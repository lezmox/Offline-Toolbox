import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { OfflineDatabase } from '../server/db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');

function loadJson(p, fallback) {
  if (!fs.existsSync(p)) return fallback;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function main() {
  const dbPath = path.join(DATA_DIR, 'index.sqlite');
  const db = new OfflineDatabase(dbPath);
  db.clearIndex();

  const docs = [];

  // 1. Field Guides
  const guides = loadJson(path.join(DATA_DIR, 'field-guides', 'guides.json'), []);
  for (const g of guides) {
    const bodyParts = [
      g.summary || '',
      ...(g.warnings || []),
      ...(g.sections || []).map((s) => `${s.heading}\n${(s.steps || []).join('\n')}\n${s.content || ''}`),
    ];
    docs.push({
      doc_id: g.id,
      kind: 'field-guide',
      category: g.category,
      title: g.title,
      body: bodyParts.join('\n'),
      meta: { urgency: g.urgency, readTime: g.readTime },
    });
  }

  // 2. E-Books (index up to 60KB of clean prose per book to keep FTS5 fast and compact)
  const catalog = loadJson(path.join(DATA_DIR, 'ebooks', 'catalog.json'), { books: [] });
  const booksDir = path.join(DATA_DIR, 'ebooks', 'books');
  for (const book of catalog.books || []) {
    const full = path.join(booksDir, book.file);
    if (!fs.existsSync(full)) continue;
    const rawBuf = fs.readFileSync(full);
    const raw = full.endsWith('.gz')
      ? zlib.gunzipSync(rawBuf).toString('utf8')
      : rawBuf.toString('utf8');
    // Sample start + middle + key headers if book is huge so search covers the whole book while staying compact
    let indexedText = raw;
    if (raw.length > 60_000) {
      const part1 = raw.slice(0, 30_000);
      const mid = Math.floor(raw.length / 2);
      const part2 = raw.slice(mid - 15_000, mid + 15_000);
      indexedText = `${book.summary || ''}\n${part1}\n${part2}`;
    }
    docs.push({
      doc_id: book.id,
      kind: 'ebook',
      category: book.category,
      title: book.title,
      body: `${book.author} ${book.summary || ''}\n${indexedText}`,
      meta: { author: book.author, file: book.file, bytes: book.bytes },
    });
  }

  // 3. Offline Map Cities (supports .geojson or .geojson.gz)
  const citiesGz = path.join(DATA_DIR, 'maps', 'cities.geojson.gz');
  const citiesRaw = path.join(DATA_DIR, 'maps', 'cities.geojson');
  const citiesPath = fs.existsSync(citiesGz) ? citiesGz : citiesRaw;
  if (fs.existsSync(citiesPath)) {
    const buf = fs.readFileSync(citiesPath);
    const geo = JSON.parse(
      citiesPath.endsWith('.gz') ? zlib.gunzipSync(buf).toString('utf8') : buf.toString('utf8')
    );
    for (let i = 0; i < (geo.features || []).length; i++) {
      const f = geo.features[i];
      const p = f.properties || {};
      const coords = f.geometry?.coordinates;
      if (!p.name || !Array.isArray(coords)) continue;
      docs.push({
        doc_id: `city-${i}`,
        kind: 'city',
        category: p.adm0name || 'World',
        title: p.name,
        body: [p.nameascii, p.adm1name, p.adm0name, p.featurecla].filter(Boolean).join(' '),
        meta: {
          lat: Number(coords[1].toFixed(4)),
          lon: Number(coords[0].toFixed(4)),
          pop: p.pop_max || 0,
          country: p.adm0name || '',
          region: p.adm1name || '',
        },
      });
    }
  }

  // 4. Offline Translator Phrases & Words
  const dict = loadJson(path.join(DATA_DIR, 'translate', 'dictionary.json'), { phrases: [], words: [] });
  for (let i = 0; i < (dict.phrases || []).length; i++) {
    const ph = dict.phrases[i];
    const allTexts = Object.values(ph.translations || {})
      .map((t) => `${t.text} ${t.phonetic || ''}`)
      .join(' ');
    docs.push({
      doc_id: `phrase-${i}`,
      kind: 'translate',
      category: ph.category,
      title: ph.en,
      body: `${ph.en} ${allTexts}`,
      meta: { category: ph.category },
    });
  }
  for (let i = 0; i < (dict.words || []).length; i++) {
    const w = dict.words[i];
    const translations = Object.entries(w)
      .filter(([k]) => k !== 'en' && k !== 'category')
      .map(([, v]) => v)
      .join(' ');
    docs.push({
      doc_id: `word-${i}`,
      kind: 'translate',
      category: w.category || 'Vocabulary',
      title: `${w.en} (${w.es || ''} / ${w.fr || ''} / ${w.de || ''})`,
      body: `${w.en} ${translations}`,
      meta: { category: w.category || 'Vocabulary', word: w.en },
    });
  }

  db.insertIndexDocs(docs);
  db.db.exec("INSERT INTO search_index(search_index) VALUES('optimize');");
  db.db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  db.db.exec('VACUUM;');
  const stats = db.getIndexStats();
  db.close();

  const dbSize = fs.statSync(dbPath).size;
  console.log(
    `[index] Indexed ${stats.total} records (${JSON.stringify(stats.byKind)}) -> ${(dbSize / 1e6).toFixed(2)} MB`
  );
}

main();
