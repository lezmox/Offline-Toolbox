import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getStorageSummary, BUDGET_BYTES } from '../server/storage.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = 4193;
const KIWIX_PORT = 4194;

function assert(cond, msg) {
  if (!cond) throw new Error(`VERIFY FAILED: ${msg}`);
  console.log(`[PASS] ${msg}`);
}

async function waitForServer(url, timeoutMs = 12000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function main() {
  // 1. Storage budget check (700 MB ceiling)
  const storage = getStorageSummary(ROOT_DIR);
  console.log(`\nStorage total: ${storage.totalFormatted} (${storage.totalBytes.toLocaleString()} bytes) / ${storage.budgetFormatted}`);
  for (const m of storage.breakdown) {
    console.log(`  - ${m.name}: ${m.formatted} (${m.files} files)`);
  }
  assert(BUDGET_BYTES === 700_000_000, 'Storage ceiling configured to 700 MB (700,000,000 bytes)');
  assert(storage.totalBytes <= BUDGET_BYTES, `Total workspace size (${storage.totalFormatted}) is strictly under 700 MB`);
  assert(storage.zims.length >= 7, `Loaded ${storage.zims.length} Kiwix ZIM archives`);

  // 2. Boot local server on test port
  const proc = spawn(process.execPath, [path.join(ROOT_DIR, 'server', 'index.mjs')], {
    cwd: ROOT_DIR,
    env: { ...process.env, PORT: String(PORT), KIWIX_PORT: String(KIWIX_PORT), OFFLINE_TOOLBOX_OPEN: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    const base = `http://127.0.0.1:${PORT}`;
    const up = await waitForServer(`${base}/api/status`, 12000);
    assert(up, 'Local HTTP server started and responded on /api/status');

    // 3. Status & Kiwix check (allow brief background Kiwix warm-up after instant HTTP bind)
    let status = await fetch(`${base}/api/status`).then((r) => r.json());
    const tKiwix = Date.now();
    while (!status.kiwix.running && Date.now() - tKiwix < 5000) {
      await new Promise((r) => setTimeout(r, 150));
      status = await fetch(`${base}/api/status`).then((r) => r.json());
    }
    assert(status.kiwix.running === true, `Local kiwix-serve engine online with ${status.kiwix.zims.length} ZIMs`);
    assert(status.counts.ebooks >= 50, `E-Books catalog has ${status.counts.ebooks} available offline books`);
    assert(status.counts.fieldGuides >= 16, `Field Guides loaded (${status.counts.fieldGuides} emergency protocols)`);
    assert(status.index.total >= 7400, `SQLite FTS5 index populated (${status.index.total} indexed docs)`);

    // 4. Unified global search (SQLite FTS5 + Kiwix live search)
    const search = await fetch(`${base}/api/search?q=water`).then((r) => r.json());
    assert(search.local.length > 0, `Unified local search returned ${search.local.length} matches for "water"`);
    assert(search.wikis.length > 0, `Live offline Kiwix ZIM search returned ${search.wikis.length} wiki articles for "water"`);

    // 5. E-Book reader decompression test
    const bookRes = await fetch(`${base}/api/ebooks/read/pg-34607`).then((r) => r.json());
    assert(bookRes.content && bookRes.content.length > 50000, `E-Book reader served "${bookRes.book.title}" (${bookRes.content.length} chars)`);

    // 6. Kiwix reverse proxy HTML test
    const kiwixHtml = await fetch(`${base}/kiwix/`).then((r) => r.text());
    assert(kiwixHtml.includes('Kiwix') || kiwixHtml.includes('wikipedia_en_top'), 'Kiwix reverse proxy (/kiwix/) serves live offline Wikipedia UI');

    // 7. Offline maps & gzipped layer serving test
    const layers = await fetch(`${base}/api/maps/layers`).then((r) => r.json());
    const layerKeys = Object.keys(layers.layers || {});
    assert(layerKeys.length >= 11 && layers.layers.airports && layers.layers.ports && layers.layers.graticules, `Offline Natural Earth vector map layers ready (${layerKeys.length} layers)`);
    const airportsGeo = await fetch(`${base}${layers.layers.airports.url}`).then((r) => r.json());
    assert(airportsGeo.type === 'FeatureCollection' && airportsGeo.features.length > 500, `Transparent gzipped GeoJSON served cleanly (${airportsGeo.features.length} airports)`);
    const citySearch = await fetch(`${base}/api/search?q=Denver&kind=city`).then((r) => r.json());
    assert(citySearch.local.some((c) => c.title.includes('Denver')), 'Offline city search located Denver');

    // 8. Offline translator test
    const tr = await fetch(`${base}/api/translate`).then((r) => r.json());
    assert(tr.languages.length === 10 && tr.phrases.length >= 24 && tr.words.length >= 90, `Offline translator ready (${tr.languages.length} languages, ${tr.phrases.length} phrases, ${tr.words.length} words)`);

    // 9. Offline PC Tools & FFmpeg Media Studio test
    const pcStatus = await fetch(`${base}/api/pc-tools/status`).then((r) => r.json());
    assert(pcStatus.ffmpegAvailable === true, `Native FFmpeg media engine ready (${pcStatus.ffmpegVersion}, ${pcStatus.ffmpegSource})`);
    const sysinfo = await fetch(`${base}/api/pc-tools/sysinfo`).then((r) => r.json());
    assert(sysinfo.cpu && sysinfo.memory && sysinfo.memory.totalBytes > 0, `PC Diagnostics API returned live hardware info (${sysinfo.cpu.cores} cores)`);

    // 10. Local vendor libs check
    for (const v of ['maplibre-gl.js', 'maplibre-gl.css', 'pdf-lib.min.js', 'fflate.js']) {
      const r = await fetch(`${base}/vendor/${v}`);
      assert(r.ok, `Local vendor asset /vendor/${v} served`);
    }

    // 11. Zero external URLs in public/index.html
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'index.html'), 'utf8');
    assert(!/https?:\/\//i.test(indexHtml), 'Zero external CDN/HTTP links in public/index.html (100% air-gap safe)');

    console.log('\nALL VERIFICATION CHECKS PASSED!');
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error('\n' + err.message);
  process.exit(1);
});
