import fs from 'node:fs';
import path from 'node:path';

export const BUDGET_BYTES = 700_000_000; // 700 MB decimal hard ceiling

const storageCache = new Map();
const CACHE_TTL_MS = 5000;

export function invalidateStorageCache() {
  storageCache.clear();
}

function walkBytes(dirPath) {
  let total = 0;
  let files = 0;
  if (!fs.existsSync(dirPath)) return { bytes: 0, files: 0 };
  const stack = [dirPath];
  while (stack.length > 0) {
    const current = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name === '.git') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        try {
          total += fs.statSync(full).size;
          files += 1;
        } catch {
          // ignore transient files
        }
      }
    }
  }
  return { bytes: total, files };
}

export function formatBytes(bytes) {
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function getStorageSummary(rootDir, opts = {}) {
  const key = path.resolve(rootDir);
  const now = Date.now();
  const hit = storageCache.get(key);
  if (!opts.force && hit && now - hit.at < CACHE_TTL_MS) {
    return hit.value;
  }

  const modules = [
    { id: 'zims', name: 'Offline Wikis (Kiwix ZIMs)', path: path.join(rootDir, 'data', 'zims') },
    { id: 'kiwix', name: 'Kiwix Local Engine', path: path.join(rootDir, 'bin', 'kiwix') },
    { id: 'ffmpeg', name: 'FFmpeg Media Engine', path: path.join(rootDir, 'bin', 'ffmpeg') },
    { id: 'ebooks', name: 'E-Books Library', path: path.join(rootDir, 'data', 'ebooks') },
    { id: 'maps', name: 'Offline World Maps', path: path.join(rootDir, 'data', 'maps') },
    { id: 'translate', name: 'Offline Translator & Phrasebooks', path: path.join(rootDir, 'data', 'translate') },
    { id: 'field-guides', name: 'Emergency Field Guides', path: path.join(rootDir, 'data', 'field-guides') },
    { id: 'personal', name: 'Personal Files', path: path.join(rootDir, 'data', 'personal') },
    { id: 'vault', name: 'Encrypted Vault', path: path.join(rootDir, 'data', 'vault') },
    { id: 'app', name: 'Application, UI & Search Index', path: null },
  ];

  const trackedDirs = modules.filter((m) => m.path).map((m) => path.resolve(m.path));
  const totalAll = walkBytes(rootDir);

  let trackedBytes = 0;
  let trackedFiles = 0;
  const breakdown = [];

  for (const mod of modules) {
    if (mod.path) {
      const stats = walkBytes(mod.path);
      trackedBytes += stats.bytes;
      trackedFiles += stats.files;
      breakdown.push({
        id: mod.id,
        name: mod.name,
        bytes: stats.bytes,
        formatted: formatBytes(stats.bytes),
        files: stats.files,
      });
    } else {
      const appBytes = Math.max(0, totalAll.bytes - trackedBytes);
      const appFiles = Math.max(0, totalAll.files - trackedFiles);
      breakdown.push({
        id: mod.id,
        name: mod.name,
        bytes: appBytes,
        formatted: formatBytes(appBytes),
        files: appFiles,
      });
    }
  }

  // List individual ZIM files
  const zimsDir = path.join(rootDir, 'data', 'zims');
  const zims = [];
  if (fs.existsSync(zimsDir)) {
    for (const f of fs.readdirSync(zimsDir).sort()) {
      if (f.endsWith('.zim')) {
        const st = fs.statSync(path.join(zimsDir, f));
        zims.push({
          filename: f,
          slug: f.replace(/\.zim$/i, ''),
          bytes: st.size,
          formatted: formatBytes(st.size),
        });
      }
    }
  }

  const result = {
    totalBytes: totalAll.bytes,
    totalFormatted: formatBytes(totalAll.bytes),
    totalFiles: totalAll.files,
    budgetBytes: BUDGET_BYTES,
    budgetFormatted: formatBytes(BUDGET_BYTES),
    percentUsed: Math.min(100, Number(((totalAll.bytes / BUDGET_BYTES) * 100).toFixed(1))),
    withinBudget: totalAll.bytes <= BUDGET_BYTES,
    remainingBytes: Math.max(0, BUDGET_BYTES - totalAll.bytes),
    remainingFormatted: formatBytes(Math.max(0, BUDGET_BYTES - totalAll.bytes)),
    breakdown,
    zims,
    trackedDirCount: trackedDirs.length,
  };
  storageCache.set(key, { at: now, value: result });
  return result;
}
