import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { OfflineDatabase } from './db.mjs';
import { KiwixManager } from './kiwix.mjs';
import { EncryptedVault } from './vault.mjs';
import { getStorageSummary, invalidateStorageCache } from './storage.mjs';
import { handlePcToolsApi } from './pctools.mjs';
import {
  listPersonalFiles,
  savePersonalFile,
  readPersonalFile,
  deletePersonalFile,
  safeResolve,
} from './files.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = path.join(ROOT_DIR, 'data');

const PORT = Number(process.env.PORT || 4173);
const KIWIX_PORT = Number(process.env.KIWIX_PORT || 4174);

const db = new OfflineDatabase(path.join(DATA_DIR, 'index.sqlite'));
const kiwix = new KiwixManager(ROOT_DIR, KIWIX_PORT);
const vault = new EncryptedVault(path.join(DATA_DIR, 'vault'));

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/geo+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.geojson', '.svg', '.txt', '.md']);
const jsonFileCache = new Map();
const staticAssetCache = new Map();
const bookTextLru = new Map();
let catalogCache = null;

function pickEncoding(req) {
  const ae = String(req?.headers?.['accept-encoding'] || '');
  if (ae.includes('br')) return 'br';
  if (ae.includes('gzip')) return 'gzip';
  return 'identity';
}

function compressBuffer(buf, encoding) {
  if (encoding === 'br') {
    return zlib.brotliCompressSync(buf, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
    });
  }
  if (encoding === 'gzip') {
    return zlib.gzipSync(buf, { level: 6 });
  }
  return buf;
}

function sendJson(res, status, data) {
  const raw = Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': String(raw.length),
  });
  res.end(raw);
}

const serializedResponseCache = new Map();
function sendCachedJson(res, cacheKey, ttlMs, producer) {
  const now = Date.now();
  const hit = serializedResponseCache.get(cacheKey);
  if (hit && now - hit.at < ttlMs) {
    return sendJson(res, 200, hit.buf);
  }
  const buf = Buffer.from(JSON.stringify(producer()), 'utf8');
  serializedResponseCache.set(cacheKey, { at: now, buf });
  return sendJson(res, 200, buf);
}

function readJsonBody(req, maxBytes = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function loadJsonFile(filePath, fallback) {
  try {
    const cached = jsonFileCache.get(filePath);
    const now = Date.now();
    if (cached && now - cached.checkedAt < 2000) {
      return cached.data;
    }
    if (!fs.existsSync(filePath)) return fallback;
    const st = fs.statSync(filePath);
    if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
      cached.checkedAt = now;
      return cached.data;
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    jsonFileCache.set(filePath, { mtimeMs: st.mtimeMs, size: st.size, checkedAt: now, data });
    return data;
  } catch {
    return fallback;
  }
}

function getEbooksCatalog(force = false) {
  const now = Date.now();
  if (!force && catalogCache && now - catalogCache.at < 10000) {
    return catalogCache.value;
  }
  const catalogPath = path.join(DATA_DIR, 'ebooks', 'catalog.json');
  const catalog = loadJsonFile(catalogPath, { categories: [], books: [] });
  const booksDir = path.join(DATA_DIR, 'ebooks', 'books');

  // Merge user-dropped files in data/ebooks/books/ that aren't in catalog.json
  const knownFiles = new Set((catalog.books || []).map((b) => b.file));
  const extraBooks = [];
  if (fs.existsSync(booksDir)) {
    for (const file of fs.readdirSync(booksDir)) {
      if (file.startsWith('.') || knownFiles.has(file)) continue;
      const full = path.join(booksDir, file);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      if (!['.txt', '.md', '.html', '.htm', '.pdf'].includes(ext)) continue;
      extraBooks.push({
        id: `user-${file.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`,
        title: file.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
        author: 'Local Library',
        category: 'User Added',
        file,
        format: ext.slice(1),
        bytes: fs.statSync(full).size,
        summary: 'Added locally to data/ebooks/books/.',
      });
    }
  }

  const allBooks = [
    ...(catalog.books || []).map((b) => {
      const full = path.join(booksDir, b.file);
      const exists = fs.existsSync(full);
      const bytes = exists ? fs.statSync(full).size : 0;
      return { ...b, available: exists, bytes };
    }),
    ...extraBooks.map((b) => ({ ...b, available: true })),
  ];

  // Category counts
  const catMap = new Map();
  for (const cat of catalog.categories || []) {
    catMap.set(cat.name, { ...cat, count: 0 });
  }
  for (const book of allBooks) {
    if (!catMap.has(book.category)) {
      catMap.set(book.category, {
        name: book.category,
        group: 'Custom',
        description: 'Locally added offline documents and books.',
        count: 0,
      });
    }
    catMap.get(book.category).count += 1;
  }

  const value = {
    categories: Array.from(catMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    books: allBooks,
  };
  catalogCache = { at: now, value };
  return value;
}

function serveStaticFile(res, filePath, cacheControl = 'public, max-age=3600') {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const st = fs.statSync(filePath);
  const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  if (res._req?.headers?.['if-none-match'] === etag) {
    res.writeHead(304, { ETag: etag, 'Cache-Control': cacheControl });
    res.end();
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = STATIC_MIME[ext] || 'application/octet-stream';

  if (COMPRESSIBLE_EXTS.has(ext) && st.size >= 1024 && st.size <= 2_500_000) {
    const enc = pickEncoding(res._req);
    const cacheKey = `${filePath}|${etag}|${enc}`;
    let payload = staticAssetCache.get(cacheKey);
    if (!payload) {
      const raw = fs.readFileSync(filePath);
      payload = enc === 'identity' ? raw : compressBuffer(raw, enc);
      if (staticAssetCache.size >= 40) {
        staticAssetCache.delete(staticAssetCache.keys().next().value);
      }
      staticAssetCache.set(cacheKey, payload);
    }
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      ETag: etag,
      'Content-Length': String(payload.length),
    };
    if (enc !== 'identity') {
      headers['Content-Encoding'] = enc;
      headers['Vary'] = 'Accept-Encoding';
    }
    res.writeHead(200, headers);
    res.end(payload);
    return;
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    ETag: etag,
    'Content-Length': String(st.size),
  });
  fs.createReadStream(filePath).pipe(res);
}

async function handleApi(req, res, parsedUrl) {
  const { pathname, searchParams } = parsedUrl;

  try {
    // Offline PC Tools & FFmpeg Media Studio API
    if (pathname.startsWith('/api/pc-tools/')) {
      const handled = await handlePcToolsApi(req, res, parsedUrl, ROOT_DIR, { sendJson, readJsonBody });
      if (handled !== false) return;
    }

    // Health & System Status
    if (pathname === '/api/status' && req.method === 'GET') {
      const storage = getStorageSummary(ROOT_DIR);
      const indexStats = db.getIndexStats();
      const ebooks = getEbooksCatalog();
      const guides = loadJsonFile(path.join(DATA_DIR, 'field-guides', 'guides.json'), []);
      const translate = loadJsonFile(path.join(DATA_DIR, 'translate', 'dictionary.json'), {
        languages: [],
        phrases: [],
        words: [],
      });
      return sendJson(res, 200, {
        name: 'Offline Toolbox',
        version: '1.0.0',
        offlineMode: true,
        nodeVersion: process.version,
        platform: process.platform,
        storage,
        kiwix: kiwix.getStatus(),
        vault: {
          initialized: vault.isInitialized(),
          unlocked: vault.isUnlocked(),
          itemCount: vault.getStatus().itemCount,
        },
        index: indexStats,
        counts: {
          fieldGuides: guides.length,
          ebooks: ebooks.books.filter((b) => b.available).length,
          ebookCategories: ebooks.categories.length,
          zims: kiwix.zims.length,
          languages: (translate.languages || []).length,
          phrases: (translate.phrases || []).length,
          personalFiles: listPersonalFiles(path.join(DATA_DIR, 'personal')).length,
          vaultItems: vault.getStatus().itemCount,
        },
      });
    }

    // Unified Global Search (SQLite FTS5 + live Kiwix search)
    if (pathname === '/api/search' && req.method === 'GET') {
      const q = searchParams.get('q') || '';
      const kind = searchParams.get('kind') || '';
      const limit = Math.min(50, Number(searchParams.get('limit') || 25));
      const localResults = db.search(q, kind, limit);
      if ((!kind || kind === 'wiki') && !kiwix.running) {
        await kiwix.waitUntilStarted(2500);
      }
      const wikiResults =
        !kind || kind === 'wiki' ? await kiwix.search(q, '', Math.min(12, limit)) : [];
      return sendJson(res, 200, {
        query: q,
        local: localResults,
        wikis: wikiResults,
      });
    }

    // Field Guides
    if (pathname === '/api/field-guides' && req.method === 'GET') {
      return sendCachedJson(res, 'field-guides', 30000, () => ({
        guides: loadJsonFile(path.join(DATA_DIR, 'field-guides', 'guides.json'), []),
      }));
    }

    // E-Books Catalog & Reader
    if (pathname === '/api/ebooks' && req.method === 'GET') {
      return sendCachedJson(res, 'ebooks-catalog', 10000, () => getEbooksCatalog());
    }

    if (pathname.startsWith('/api/ebooks/read/') && req.method === 'GET') {
      const bookId = decodeURIComponent(pathname.slice('/api/ebooks/read/'.length));
      const catalog = getEbooksCatalog();
      const book = catalog.books.find((b) => b.id === bookId);
      if (!book) return sendJson(res, 404, { error: 'Book not found' });
      const filePath = safeResolve(path.join(DATA_DIR, 'ebooks', 'books'), book.file);
      if (!fs.existsSync(filePath)) return sendJson(res, 404, { error: 'Book file missing' });
      const ext = path.extname(filePath).toLowerCase();
      if (ext === '.pdf') {
        return sendJson(res, 200, {
          book,
          isPdf: true,
          url: `/api/ebooks/raw/${encodeURIComponent(book.file)}`,
        });
      }
      const st = fs.statSync(filePath);
      const lruKey = `${filePath}:${Math.floor(st.mtimeMs)}`;
      let payloadBuf = bookTextLru.get(lruKey);
      if (payloadBuf === undefined) {
        const rawBuf = fs.readFileSync(filePath);
        const text = filePath.endsWith('.gz')
          ? zlib.gunzipSync(rawBuf).toString('utf8')
          : rawBuf.toString('utf8');
        payloadBuf = Buffer.from(JSON.stringify({ book, isPdf: false, content: text }), 'utf8');
        if (bookTextLru.size >= 6) {
          bookTextLru.delete(bookTextLru.keys().next().value);
        }
        bookTextLru.set(lruKey, payloadBuf);
      }
      return sendJson(res, 200, payloadBuf);
    }

    if (pathname.startsWith('/api/ebooks/raw/') && req.method === 'GET') {
      const file = decodeURIComponent(pathname.slice('/api/ebooks/raw/'.length));
      const filePath = safeResolve(path.join(DATA_DIR, 'ebooks', 'books'), file);
      return serveStaticFile(res, filePath, 'no-store');
    }

    if (pathname === '/api/ebooks/upload' && req.method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.name || !body.contentBase64) {
        return sendJson(res, 400, { error: 'name and contentBase64 are required' });
      }
      const booksDir = path.join(DATA_DIR, 'ebooks', 'books');
      fs.mkdirSync(booksDir, { recursive: true });
      const cleanName = path.basename(body.name).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
      const target = safeResolve(booksDir, cleanName);
      const buf = Buffer.from(body.contentBase64, 'base64');
      fs.writeFileSync(target, buf);
      // Also index text files immediately
      const ext = path.extname(cleanName).toLowerCase();
      if (['.txt', '.md', '.html', '.htm'].includes(ext)) {
        const plain = buf.toString('utf8').replace(/<[^>]+>/g, ' ').slice(0, 150_000);
        db.insertIndexDocs([
          {
            doc_id: `user-${cleanName.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`,
            kind: 'ebook',
            category: 'User Added',
            title: cleanName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
            body: plain,
            meta: { author: 'Local Library', file: cleanName },
          },
        ]);
      }
      catalogCache = null;
      serializedResponseCache.delete('ebooks-catalog');
      invalidateStorageCache();
      return sendJson(res, 200, { saved: true, name: cleanName, size: buf.length });
    }

    // Kiwix Wikis
    if (pathname === '/api/wikis' && req.method === 'GET') {
      return sendJson(res, 200, kiwix.getStatus());
    }

    if (pathname === '/api/wikis/search' && req.method === 'GET') {
      const q = searchParams.get('q') || '';
      const book = searchParams.get('book') || '';
      if (!kiwix.running) await kiwix.waitUntilStarted(2500);
      const results = await kiwix.search(q, book, 25);
      return sendJson(res, 200, { query: q, results });
    }

    if (pathname === '/api/wikis/reload' && req.method === 'POST') {
      const ok = await kiwix.start();
      return sendJson(res, 200, { restarted: ok, status: kiwix.getStatus() });
    }

    // Offline Maps Data & Waypoints (supports transparent .geojson.gz serving)
    if (pathname === '/api/maps/layers' && req.method === 'GET') {
      const mapsDir = path.join(DATA_DIR, 'maps');
      const layers = {};
      if (fs.existsSync(mapsDir)) {
        for (const f of fs.readdirSync(mapsDir).sort()) {
          if (f.endsWith('.geojson') || f.endsWith('.geojson.gz')) {
            const st = fs.statSync(path.join(mapsDir, f));
            const key = f.replace(/\.geojson(?:\.gz)?$/i, '');
            const publicName = `${key}.geojson`;
            layers[key] = {
              file: publicName,
              url: `/api/maps/layer/${encodeURIComponent(publicName)}`,
              bytes: st.size,
              compressed: f.endsWith('.gz'),
            };
          }
        }
      }
      return sendJson(res, 200, { layers, waypoints: db.listWaypoints() });
    }

    if (pathname.startsWith('/api/maps/layer/') && req.method === 'GET') {
      const file = decodeURIComponent(pathname.slice('/api/maps/layer/'.length));
      const mapsDir = path.join(DATA_DIR, 'maps');
      const exactPath = safeResolve(mapsDir, file);
      const gzPath = exactPath.endsWith('.gz') ? exactPath : `${exactPath}.gz`;
      if (fs.existsSync(gzPath) && fs.statSync(gzPath).isFile()) {
        const st = fs.statSync(gzPath);
        const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
        if (req.headers['if-none-match'] === etag) {
          res.writeHead(304, { ETag: etag, 'Cache-Control': 'public, max-age=86400' });
          res.end();
          return;
        }
        const acceptGzip = String(req.headers['accept-encoding'] || '').includes('gzip');
        if (acceptGzip) {
          res.writeHead(200, {
            'Content-Type': 'application/geo+json; charset=utf-8',
            'Content-Encoding': 'gzip',
            'Content-Length': String(st.size),
            ETag: etag,
            'Cache-Control': 'public, max-age=86400',
            Vary: 'Accept-Encoding',
          });
          fs.createReadStream(gzPath).pipe(res);
        } else {
          res.writeHead(200, {
            'Content-Type': 'application/geo+json; charset=utf-8',
            ETag: etag,
            'Cache-Control': 'public, max-age=86400',
          });
          fs.createReadStream(gzPath).pipe(zlib.createGunzip()).pipe(res);
        }
        return;
      }
      return serveStaticFile(res, exactPath, 'public, max-age=86400');
    }

    if (pathname === '/api/maps/waypoints' && req.method === 'GET') {
      return sendJson(res, 200, { waypoints: db.listWaypoints() });
    }

    if (pathname === '/api/maps/waypoints' && req.method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.name || typeof body.lat !== 'number' || typeof body.lon !== 'number') {
        return sendJson(res, 400, { error: 'name, lat, and lon are required' });
      }
      const wp = db.addWaypoint({
        id: body.id || crypto.randomUUID(),
        name: body.name,
        category: body.category || 'shelter',
        lat: body.lat,
        lon: body.lon,
        notes: body.notes || '',
      });
      return sendJson(res, 200, { waypoint: wp });
    }

    if (pathname.startsWith('/api/maps/waypoints/') && req.method === 'DELETE') {
      const id = decodeURIComponent(pathname.slice('/api/maps/waypoints/'.length));
      return sendJson(res, 200, db.deleteWaypoint(id));
    }

    // Offline Translator & Phrasebook
    if (pathname === '/api/translate' && req.method === 'GET') {
      const data = loadJsonFile(path.join(DATA_DIR, 'translate', 'dictionary.json'), {
        languages: [],
        phrases: [],
        words: [],
      });
      return sendJson(res, 200, data);
    }

    // Encrypted Vault (AES-256-GCM)
    if (pathname === '/api/vault/status' && req.method === 'GET') {
      return sendJson(res, 200, vault.getStatus());
    }
    if (pathname === '/api/vault/init' && req.method === 'POST') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, vault.init(body.password));
    }
    if (pathname === '/api/vault/unlock' && req.method === 'POST') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, vault.unlock(body.password));
    }
    if (pathname === '/api/vault/lock' && req.method === 'POST') {
      return sendJson(res, 200, vault.lock());
    }
    if (pathname === '/api/vault/change-password' && req.method === 'POST') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, vault.changePassword(body.currentPassword, body.newPassword));
    }
    if (pathname === '/api/vault/items' && req.method === 'POST') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { item: vault.saveItem(body) });
    }
    if (pathname.startsWith('/api/vault/items/') && req.method === 'GET') {
      const id = decodeURIComponent(pathname.slice('/api/vault/items/'.length));
      return sendJson(res, 200, { item: vault.getItem(id) });
    }
    if (pathname.startsWith('/api/vault/items/') && req.method === 'DELETE') {
      const id = decodeURIComponent(pathname.slice('/api/vault/items/'.length));
      return sendJson(res, 200, vault.deleteItem(id));
    }

    // Personal Files
    const personalDir = path.join(DATA_DIR, 'personal');
    if (pathname === '/api/personal/files' && req.method === 'GET') {
      return sendJson(res, 200, { files: listPersonalFiles(personalDir) });
    }
    if (pathname === '/api/personal/files' && req.method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.name || (!body.contentBase64 && typeof body.text !== 'string')) {
        return sendJson(res, 400, { error: 'name and content are required' });
      }
      const buf = body.contentBase64
        ? Buffer.from(body.contentBase64, 'base64')
        : Buffer.from(body.text, 'utf8');
      const file = savePersonalFile(personalDir, body.name, buf);
      return sendJson(res, 200, { file });
    }
    if (
      (pathname === '/api/personal/files' || pathname.startsWith('/api/personal/files/')) &&
      req.method === 'PUT'
    ) {
      const body = await readJsonBody(req);
      const urlRel = pathname.startsWith('/api/personal/files/')
        ? decodeURIComponent(pathname.slice('/api/personal/files/'.length))
        : '';
      const rawTarget = urlRel || body.path || body.name;
      if (!rawTarget || (!body.contentBase64 && typeof body.text !== 'string')) {
        return sendJson(res, 400, { error: 'path (or name) and content are required' });
      }
      const normalizedRel = String(rawTarget).replace(/\\/g, '/').replace(/^\/+/, '');
      const segments = normalizedRel.split('/').filter(Boolean);
      if (segments.length === 0 || segments.some((s) => s.startsWith('.') || s === '..')) {
        return sendJson(res, 400, { error: 'Invalid file path' });
      }
      const buf = body.contentBase64
        ? Buffer.from(body.contentBase64, 'base64')
        : Buffer.from(body.text, 'utf8');
      let file;
      if (segments.length === 1) {
        file = savePersonalFile(personalDir, segments[0], buf);
      } else {
        const cleanParts = segments.map((s) => s.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_'));
        const relPath = cleanParts.join('/');
        const fullPath = safeResolve(personalDir, relPath);
        fs.mkdirSync(path.dirname(fullPath), { recursive: true });
        fs.writeFileSync(fullPath, buf);
        const st = fs.statSync(fullPath);
        file = {
          name: path.basename(fullPath),
          path: relPath,
          size: st.size,
          modifiedAt: st.mtime.toISOString(),
        };
      }
      return sendJson(res, 200, { file });
    }
    if (pathname.startsWith('/api/personal/raw/') && req.method === 'GET') {
      const rel = decodeURIComponent(pathname.slice('/api/personal/raw/'.length));
      const { buffer, mimeType, name } = readPersonalFile(personalDir, rel);
      const dl = searchParams.get('download') === '1';
      res.writeHead(200, {
        'Content-Type': mimeType,
        'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename="${name.replace(/"/g, '')}"`,
        'Cache-Control': 'no-store',
      });
      res.end(buffer);
      return;
    }
    if (pathname.startsWith('/api/personal/files/') && req.method === 'DELETE') {
      const rel = decodeURIComponent(pathname.slice('/api/personal/files/'.length));
      return sendJson(res, 200, deletePersonalFile(personalDir, rel));
    }
    if (pathname === '/api/personal/encrypt-to-vault' && req.method === 'POST') {
      const body = await readJsonBody(req);
      if (!vault.isUnlocked()) {
        return sendJson(res, 403, { error: 'Unlock your Encrypted Vault first before encrypting a personal file.' });
      }
      const { buffer, mimeType, name } = readPersonalFile(personalDir, body.path);
      const saved = vault.saveItem({
        kind: 'file',
        name,
        mimeType,
        contentBase64: buffer.toString('base64'),
      });
      if (body.deleteOriginal) {
        deletePersonalFile(personalDir, body.path);
      }
      return sendJson(res, 200, { encrypted: true, item: saved });
    }

    // Bookmarks & Utilities persistence (Checklists / Scratchpad)
    if (pathname === '/api/bookmarks' && req.method === 'GET') {
      return sendJson(res, 200, { bookmarks: db.listBookmarks() });
    }
    if (pathname === '/api/bookmarks/toggle' && req.method === 'POST') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, db.toggleBookmark(body));
    }
    if (pathname.startsWith('/api/kv/') && req.method === 'GET') {
      const key = decodeURIComponent(pathname.slice('/api/kv/'.length));
      return sendJson(res, 200, { key, value: db.getKV(key, null) });
    }
    if (pathname.startsWith('/api/kv/') && req.method === 'POST') {
      const key = decodeURIComponent(pathname.slice('/api/kv/'.length));
      const body = await readJsonBody(req);
      return sendJson(res, 200, db.setKV(key, body.value));
    }

    return sendJson(res, 404, { error: `Unknown API route: ${pathname}` });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || 'Request failed' });
  }
}

const server = http.createServer(async (req, res) => {
  res._req = req;
  const parsedUrl = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const { pathname } = parsedUrl;

  if (pathname === '/kiwix' || pathname.startsWith('/kiwix/')) {
    if (!kiwix.running) await kiwix.waitUntilStarted(2500);
    return kiwix.proxyRequest(req, res);
  }

  if (pathname.startsWith('/api/')) {
    return handleApi(req, res, parsedUrl);
  }

  // Static UI files
  let rel = pathname === '/' ? '/index.html' : pathname;
  try {
    const filePath = safeResolve(PUBLIC_DIR, rel);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      return serveStaticFile(res, filePath, 'no-cache');
    }
  } catch {
    // fall through to SPA index
  }
  return serveStaticFile(res, path.join(PUBLIC_DIR, 'index.html'), 'no-cache');
});

function openBrowser(url) {
  const cmd =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

async function boot() {
  // Bind HTTP server first for instant cold start, then warm up Kiwix on next tick
  server.listen(PORT, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${PORT}`;
    console.log(`[Offline Toolbox] Listening on ${url}`);
    if (process.env.OFFLINE_TOOLBOX_OPEN === '1') {
      openBrowser(url);
    }
    setImmediate(() => {
      kiwix.start().then((ok) => {
        const storage = getStorageSummary(ROOT_DIR);
        console.log(
          `[Offline Toolbox] Kiwix engine: ${ok ? `ONLINE (${kiwix.zims.length} ZIMs)` : `OFFLINE (${kiwix.error})`}`
        );
        console.log(
          `[Offline Toolbox] Storage used: ${storage.totalFormatted} / ${storage.budgetFormatted} (${storage.percentUsed}%)`
        );
      });
    });
  });
}

function shutdown() {
  kiwix.stop();
  db.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

boot();
