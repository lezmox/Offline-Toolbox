import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export class OfflineDatabase {
  constructor(dbPath) {
    this.dbPath = dbPath;
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.searchCache = new Map();
    this.statsCache = null;
    this.initSchema();
    this.initStatements();
  }

  initSchema() {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = MEMORY;
      PRAGMA cache_size = -16000;
      PRAGMA mmap_size = 67108864;

      CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
        doc_id UNINDEXED,
        kind UNINDEXED,
        category,
        title,
        body,
        meta UNINDEXED,
        tokenize = 'porter unicode61'
      );

      CREATE TABLE IF NOT EXISTS waypoints (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'shelter',
        lat REAL NOT NULL,
        lon REAL NOT NULL,
        notes TEXT DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bookmarks (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        target_id TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS kv_store (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  }

  initStatements() {
    this.stmts = {
      searchAll: this.db.prepare(
        `SELECT doc_id, kind, category, title,
           snippet(search_index, 4, '<mark>', '</mark>', '...', 24) AS snippet,
           meta, bm25(search_index, 0.0, 0.0, 2.0, 6.0, 1.0) AS score
         FROM search_index
         WHERE search_index MATCH ?
         ORDER BY score LIMIT ?`
      ),
      searchKind: this.db.prepare(
        `SELECT doc_id, kind, category, title,
           snippet(search_index, 4, '<mark>', '</mark>', '...', 24) AS snippet,
           meta, bm25(search_index, 0.0, 0.0, 2.0, 6.0, 1.0) AS score
         FROM search_index
         WHERE search_index MATCH ? AND kind = ?
         ORDER BY score LIMIT ?`
      ),
      indexStats: this.db.prepare('SELECT kind, COUNT(*) AS count FROM search_index GROUP BY kind'),
      listWaypoints: this.db.prepare('SELECT * FROM waypoints ORDER BY created_at DESC'),
      listBookmarks: this.db.prepare('SELECT * FROM bookmarks ORDER BY created_at DESC'),
      getKV: this.db.prepare('SELECT value FROM kv_store WHERE key = ?'),
    };
  }

  clearIndex() {
    this.searchCache.clear();
    this.statsCache = null;
    this.db.exec('DELETE FROM search_index;');
  }

  insertIndexDocs(docs) {
    this.searchCache.clear();
    this.statsCache = null;
    const stmt = this.db.prepare(
      'INSERT INTO search_index (doc_id, kind, category, title, body, meta) VALUES (?, ?, ?, ?, ?, ?)'
    );
    this.db.exec('BEGIN');
    try {
      for (const d of docs) {
        stmt.run(
          String(d.doc_id),
          String(d.kind),
          String(d.category || ''),
          String(d.title || ''),
          String(d.body || ''),
          JSON.stringify(d.meta || {})
        );
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  search(query, kind = '', limit = 30) {
    const clean = String(query || '').trim();
    if (!clean) return [];
    // Build safe FTS5 prefix query from alphanumeric tokens
    const tokens = clean
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2)
      .slice(0, 8);
    if (tokens.length === 0) return [];
    const ftsQuery = tokens.map((t) => `"${t.replace(/"/g, '')}"*`).join(' AND ');
    const cacheKey = `${kind}|${limit}|${ftsQuery}`;
    if (this.searchCache.has(cacheKey)) {
      return this.searchCache.get(cacheKey);
    }

    try {
      const rows = kind
        ? this.stmts.searchKind.all(ftsQuery, kind, limit)
        : this.stmts.searchAll.all(ftsQuery, limit);

      const mapped = rows.map((r) => ({
        docId: r.doc_id,
        kind: r.kind,
        category: r.category,
        title: r.title,
        snippet: r.snippet,
        meta: JSON.parse(r.meta || '{}'),
      }));
      if (this.searchCache.size >= 64) {
        const firstKey = this.searchCache.keys().next().value;
        this.searchCache.delete(firstKey);
      }
      this.searchCache.set(cacheKey, mapped);
      return mapped;
    } catch {
      return [];
    }
  }

  getIndexStats() {
    if (this.statsCache) return this.statsCache;
    const rows = this.stmts.indexStats.all();
    const map = {};
    let total = 0;
    for (const r of rows) {
      map[r.kind] = Number(r.count);
      total += Number(r.count);
    }
    this.statsCache = { total, byKind: map };
    return this.statsCache;
  }

  // Waypoints
  listWaypoints() {
    return this.db.prepare('SELECT * FROM waypoints ORDER BY created_at DESC').all();
  }

  addWaypoint({ id, name, category = 'shelter', lat, lon, notes = '' }) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        'INSERT OR REPLACE INTO waypoints (id, name, category, lat, lon, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(id, name, category, Number(lat), Number(lon), notes, now);
    return { id, name, category, lat: Number(lat), lon: Number(lon), notes, created_at: now };
  }

  deleteWaypoint(id) {
    this.db.prepare('DELETE FROM waypoints WHERE id = ?').run(id);
    return { deleted: true };
  }

  // Bookmarks
  listBookmarks() {
    return this.db.prepare('SELECT * FROM bookmarks ORDER BY created_at DESC').all();
  }

  toggleBookmark({ id, kind, targetId, title, subtitle = '' }) {
    const existing = this.db.prepare('SELECT id FROM bookmarks WHERE id = ?').get(id);
    if (existing) {
      this.db.prepare('DELETE FROM bookmarks WHERE id = ?').run(id);
      return { bookmarked: false, id };
    }
    const now = new Date().toISOString();
    this.db
      .prepare(
        'INSERT INTO bookmarks (id, kind, target_id, title, subtitle, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(id, kind, targetId, title, subtitle, now);
    return { bookmarked: true, id };
  }

  // Key-value persistence for checklists & scratchpad
  getKV(key, fallback = null) {
    const row = this.db.prepare('SELECT value FROM kv_store WHERE key = ?').get(key);
    if (!row) return fallback;
    try {
      return JSON.parse(row.value);
    } catch {
      return fallback;
    }
  }

  setKV(key, value) {
    const now = new Date().toISOString();
    this.db
      .prepare('INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES (?, ?, ?)')
      .run(key, JSON.stringify(value), now);
    return { saved: true, updatedAt: now };
  }

  close() {
    this.db.close();
  }
}
