import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MAPS_DIR = path.resolve(__dirname, '..', 'data', 'maps');

const PROP_WHITELIST = {
  countries: ['NAME', 'ADMIN', 'CONTINENT', 'SUBREGION', 'POP_EST'],
  states: ['name', 'admin'],
  cities: ['name', 'nameascii', 'adm1name', 'adm0name', 'adm0cap', 'pop_max', 'featurecla'],
  airports: ['name', 'name_en', 'iata_code', 'gps_code', 'type'],
  ports: ['name'],
  peaks: ['name', 'elevation', 'region'],
  rivers: ['name'],
  lakes: ['name'],
  urban: [],
  railroads_na: [],
  graticules: ['display', 'degrees'],
};

function roundCoords(coords) {
  if (typeof coords === 'number') return Math.round(coords * 10000) / 10000;
  if (Array.isArray(coords)) return coords.map(roundCoords);
  return coords;
}

function pruneFeatureCollection(geo, layerName) {
  const allowed = PROP_WHITELIST[layerName];
  if (!geo || geo.type !== 'FeatureCollection' || !Array.isArray(geo.features)) return geo;
  return {
    type: 'FeatureCollection',
    features: geo.features.map((f) => {
      const nextProps = {};
      if (allowed && f.properties) {
        for (const k of allowed) {
          if (f.properties[k] !== undefined && f.properties[k] !== null && f.properties[k] !== '') {
            nextProps[k] = f.properties[k];
          }
        }
      } else if (!allowed && f.properties) {
        Object.assign(nextProps, f.properties);
      }
      return {
        type: 'Feature',
        properties: nextProps,
        geometry: f.geometry
          ? { type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates) }
          : null,
      };
    }),
  };
}

if (!fs.existsSync(MAPS_DIR)) {
  console.log('[maps] No data/maps directory found.');
  process.exit(0);
}

let beforeRaw = 0;
let afterRaw = 0;
let beforeGz = 0;
let afterGz = 0;
let count = 0;

for (const file of fs.readdirSync(MAPS_DIR).sort()) {
  if (!file.endsWith('.geojson') && !file.endsWith('.geojson.gz')) continue;
  const full = path.join(MAPS_DIR, file);
  const layerName = file.replace(/\.geojson(?:\.gz)?$/i, '');
  const gzPath = path.join(MAPS_DIR, `${layerName}.geojson.gz`);

  const diskBuf = fs.readFileSync(full);
  const rawBuf = file.endsWith('.gz') ? zlib.gunzipSync(diskBuf) : diskBuf;
  beforeRaw += rawBuf.length;
  beforeGz += file.endsWith('.gz') ? diskBuf.length : zlib.gzipSync(rawBuf, { level: 9 }).length;

  const pruned = pruneFeatureCollection(JSON.parse(rawBuf.toString('utf8')), layerName);
  const compactBuf = Buffer.from(JSON.stringify(pruned), 'utf8');
  const gzBuf = zlib.gzipSync(compactBuf, { level: 9 });
  fs.writeFileSync(gzPath, gzBuf);
  if (!file.endsWith('.gz')) fs.unlinkSync(full);

  afterRaw += compactBuf.length;
  afterGz += gzBuf.length;
  count += 1;
  console.log(
    `[map] ${layerName}: raw ${(rawBuf.length / 1e6).toFixed(2)} -> ${(compactBuf.length / 1e6).toFixed(2)} MB | gz ${(gzBuf.length / 1e6).toFixed(2)} MB`
  );
}

console.log(
  `[done] Optimized ${count} map layers: raw ${(beforeRaw / 1e6).toFixed(2)} -> ${(afterRaw / 1e6).toFixed(2)} MB | gz ${(beforeGz / 1e6).toFixed(2)} -> ${(afterGz / 1e6).toFixed(2)} MB`
);
