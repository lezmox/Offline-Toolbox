import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const MAPS_DIR = path.join(ROOT_DIR, 'data', 'maps');

fs.mkdirSync(MAPS_DIR, { recursive: true });

const BASE_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';

const MAX_COMBINED_BYTES = 8 * 1024 * 1024; // Strict 8 MB cap for all extra layers combined
const MAX_SINGLE_BYTES = 4 * 1024 * 1024;

const PROTECTED_BASE_FILES = new Set([
  'countries.geojson',
  'states.geojson',
  'rivers.geojson',
  'lakes.geojson',
  'peaks.geojson',
  'cities.geojson',
]);

const EXTRA_LAYERS = [
  {
    name: 'airports.geojson',
    source: 'ne_10m_airports.geojson',
    label: 'Global Airports (10m)',
  },
  {
    name: 'ports.geojson',
    source: 'ne_10m_ports.geojson',
    label: 'Global Ports & Harbors (10m)',
  },
  {
    name: 'graticules.geojson',
    source: 'ne_50m_graticules_10.geojson',
    label: '10° Lat/Lon Cartographic Graticules (50m)',
  },
  {
    name: 'urban.geojson',
    source: 'ne_50m_urban_areas.geojson',
    label: 'Global Urban Footprints (50m)',
  },
  {
    name: 'railroads_na.geojson',
    source: 'ne_10m_railroads_north_america.geojson',
    label: 'North America Rail Network (10m)',
  },
];

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function headContentLength(url) {
  const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
  if (!res.ok) return { ok: false, status: res.status, bytes: 0 };
  const len = Number(res.headers.get('content-length') || 0);
  return { ok: true, status: res.status, bytes: len };
}

function validateGeoJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!parsed || parsed.type !== 'FeatureCollection' || !Array.isArray(parsed.features)) {
    throw new Error(`Invalid GeoJSON structure in ${path.basename(filePath)}`);
  }
  return {
    features: parsed.features.length,
    sampleKeys: parsed.features[0]?.properties
      ? Object.keys(parsed.features[0].properties).slice(0, 8)
      : [],
  };
}

async function downloadLayer(layer, budgetRemaining) {
  if (PROTECTED_BASE_FILES.has(layer.name)) {
    throw new Error(`Refusing to overwrite protected base layer: ${layer.name}`);
  }

  const destPath = path.join(MAPS_DIR, layer.name);
  const url = `${BASE_URL}${layer.source}`;

  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 256) {
    const size = fs.statSync(destPath).size;
    const info = validateGeoJson(destPath);
    console.log(
      `[skip] ${layer.name.padEnd(22)} ${formatBytes(size).padStart(9)} · ${info.features.toLocaleString()} features`
    );
    return { name: layer.name, bytes: size, features: info.features, skipped: true };
  }

  const head = await headContentLength(url);
  if (!head.ok) {
    console.log(`[miss] ${layer.name.padEnd(22)} HTTP ${head.status} (${layer.source})`);
    return { name: layer.name, bytes: 0, features: 0, skipped: true };
  }
  if (head.bytes > MAX_SINGLE_BYTES || head.bytes > budgetRemaining) {
    console.log(
      `[over] ${layer.name.padEnd(22)} ${formatBytes(head.bytes)} exceeds remaining budget (${formatBytes(budgetRemaining)}) — skipped`
    );
    return { name: layer.name, bytes: 0, features: 0, skipped: true };
  }

  const tmpPath = `${destPath}.part`;
  console.log(`[get]  ${layer.name.padEnd(22)} ${formatBytes(head.bytes).padStart(9)} <- ${layer.source}`);
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);

  const fileStream = fs.createWriteStream(tmpPath);
  const reader = res.body.getReader();
  let downloaded = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      downloaded += value.byteLength;
      if (downloaded > budgetRemaining) {
        throw new Error(`Download exceeded remaining budget (${formatBytes(budgetRemaining)})`);
      }
      if (!fileStream.write(value)) {
        await new Promise((r) => fileStream.once('drain', r));
      }
    }
    await new Promise((resolve, reject) => {
      fileStream.on('error', reject);
      fileStream.end(resolve);
    });
    const info = validateGeoJson(tmpPath);
    fs.renameSync(tmpPath, destPath);
    console.log(
      `[ok]   ${layer.name.padEnd(22)} ${formatBytes(downloaded).padStart(9)} · ${info.features.toLocaleString()} features`
    );
    return { name: layer.name, bytes: downloaded, features: info.features, skipped: false };
  } catch (err) {
    fileStream.destroy();
    fs.rmSync(tmpPath, { force: true });
    throw err;
  }
}

async function main() {
  console.log(`Downloading extra Natural Earth layers (budget <= ${formatBytes(MAX_COMBINED_BYTES)})...\n`);
  let totalBytes = 0;
  const summary = [];

  for (const layer of EXTRA_LAYERS) {
    const remaining = MAX_COMBINED_BYTES - totalBytes;
    const result = await downloadLayer(layer, remaining);
    totalBytes += result.bytes;
    summary.push(result);
  }

  console.log('\n--- Extra Map Layers Summary ---');
  for (const r of summary) {
    if (r.bytes > 0) {
      console.log(`  ${r.name.padEnd(22)} ${formatBytes(r.bytes).padStart(9)} (${r.features.toLocaleString()} features)`);
    }
  }
  console.log(`  TOTAL NEW MAP DATA:    ${formatBytes(totalBytes).padStart(9)} / ${formatBytes(MAX_COMBINED_BYTES)}`);
}

main().catch((err) => {
  console.error('[FATAL]', err.message || err);
  process.exit(1);
});
