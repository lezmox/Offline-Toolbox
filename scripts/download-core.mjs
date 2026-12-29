import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const BIN_KIWIX = path.join(ROOT_DIR, 'bin', 'kiwix');
const ZIMS_DIR = path.join(ROOT_DIR, 'data', 'zims');
const MAPS_DIR = path.join(ROOT_DIR, 'data', 'maps');
const VENDOR_DIR = path.join(ROOT_DIR, 'public', 'vendor');

fs.mkdirSync(BIN_KIWIX, { recursive: true });
fs.mkdirSync(ZIMS_DIR, { recursive: true });
fs.mkdirSync(MAPS_DIR, { recursive: true });
fs.mkdirSync(VENDOR_DIR, { recursive: true });

const KIWIX_ZIP_URL =
  'https://download.kiwix.org/release/kiwix-tools/kiwix-tools_win-x86_64-4.0.0.zip';

const ZIMS = [
  {
    name: 'zimgit-water_en_2024-05.zim',
    url: 'https://download.kiwix.org/zim/other/zimgit-water_en_2024-05.zim',
  },
  {
    name: 'zimgit-knots_en_2024-08.zim',
    url: 'https://download.kiwix.org/zim/other/zimgit-knots_en_2024-08.zim',
  },
  {
    name: 'zimgit-medicine_en_2024-08.zim',
    url: 'https://download.kiwix.org/zim/other/zimgit-medicine_en_2024-08.zim',
  },
  {
    name: 'zimgit-food-preparation_en_2025-04.zim',
    url: 'https://download.kiwix.org/zim/other/zimgit-food-preparation_en_2025-04.zim',
  },
  {
    name: 'wikipedia_en_top_mini_2026-09.zim',
    url: 'https://download.kiwix.org/zim/wikipedia/wikipedia_en_top_mini_2026-09.zim',
  },
  {
    name: 'wikipedia_en_chemistry_mini_2026-10.zim',
    url: 'https://download.kiwix.org/zim/wikipedia/wikipedia_en_chemistry_mini_2026-10.zim',
  },
  {
    name: 'wikipedia_en_physics_mini_2026-10.zim',
    url: 'https://download.kiwix.org/zim/wikipedia/wikipedia_en_physics_mini_2026-10.zim',
  },
];

const MAPS = [
  {
    name: 'countries.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson',
  },
  {
    name: 'states.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson',
  },
  {
    name: 'rivers.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_rivers_lake_centerlines.geojson',
  },
  {
    name: 'lakes.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson',
  },
  {
    name: 'peaks.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_geography_regions_elevation_points.geojson',
  },
  {
    name: 'cities.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson',
  },
];

const VENDOR = [
  {
    name: 'maplibre-gl.js',
    url: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js',
  },
  {
    name: 'maplibre-gl.css',
    url: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css',
  },
];

async function downloadFile(url, destPath, label) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1024) {
    console.log(`[skip] ${label} (${(fs.statSync(destPath).size / 1e6).toFixed(1)} MB)`);
    return;
  }
  const tmpPath = `${destPath}.part`;
  console.log(`[get]  ${label} <- ${url}`);
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const fileStream = fs.createWriteStream(tmpPath);
  const reader = res.body.getReader();
  let downloaded = 0;
  const total = Number(res.headers.get('content-length') || 0);
  let lastLog = Date.now();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    downloaded += value.byteLength;
    if (!fileStream.write(value)) {
      await new Promise((r) => fileStream.once('drain', r));
    }
    if (Date.now() - lastLog > 5000) {
      const pct = total ? ` (${((downloaded / total) * 100).toFixed(0)}%)` : '';
      console.log(`       ${label}: ${(downloaded / 1e6).toFixed(1)} MB${pct}`);
      lastLog = Date.now();
    }
  }
  await new Promise((r, rej) => {
    fileStream.on('error', rej);
    fileStream.end(r);
  });
  fs.renameSync(tmpPath, destPath);
  console.log(`[done] ${label}: ${(downloaded / 1e6).toFixed(2)} MB`);
}

async function setupKiwix() {
  const exePath = path.join(BIN_KIWIX, 'kiwix-serve.exe');
  if (fs.existsSync(exePath)) {
    console.log(`[skip] kiwix-serve.exe already present`);
    return;
  }
  const zipPath = path.join(BIN_KIWIX, 'kiwix-tools.zip');
  await downloadFile(KIWIX_ZIP_URL, zipPath, 'kiwix-tools_win-x86_64-4.0.0.zip');
  const tmpDir = path.join(BIN_KIWIX, '_extract');
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  execSync(
    `powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${tmpDir}' -Force"`,
    { stdio: 'inherit' }
  );

  // Copy ONLY kiwix-serve.exe and any .dll files to keep footprint minimal
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.toLowerCase() === 'kiwix-serve.exe' || entry.name.toLowerCase().endsWith('.dll')) {
        fs.copyFileSync(full, path.join(BIN_KIWIX, entry.name));
      }
    }
  };
  walk(tmpDir);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.rmSync(zipPath, { force: true });

  const files = fs.readdirSync(BIN_KIWIX);
  const totalBytes = files.reduce((acc, f) => acc + fs.statSync(path.join(BIN_KIWIX, f)).size, 0);
  console.log(`[done] kiwix-serve extracted (${files.length} files, ${(totalBytes / 1e6).toFixed(2)} MB)`);
}

async function main() {
  // Download maps + vendor + kiwix in parallel first
  await Promise.all([
    setupKiwix(),
    ...MAPS.map((m) => downloadFile(m.url, path.join(MAPS_DIR, m.name), `map/${m.name}`)),
    ...VENDOR.map((v) => downloadFile(v.url, path.join(VENDOR_DIR, v.name), `vendor/${v.name}`)),
  ]);

  // Download ZIMs with concurrency 2 so mirrors stay fast and stable
  const queue = [...ZIMS];
  const worker = async () => {
    while (queue.length > 0) {
      const item = queue.shift();
      await downloadFile(item.url, path.join(ZIMS_DIR, item.name), `zim/${item.name}`);
    }
  };
  await Promise.all([worker(), worker()]);
  console.log('ALL CORE ASSETS DOWNLOADED.');
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
