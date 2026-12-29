import fs from 'node:fs';
import path from 'node:path';

const MIME_MAP = {
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.html': 'text/html; charset=utf-8',
};

export function safeResolve(baseDir, relPath = '') {
  const cleaned = String(relPath).replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, cleaned);
  const baseResolved = path.resolve(baseDir);
  if (resolved !== baseResolved && !resolved.startsWith(baseResolved + path.sep)) {
    throw new Error('Invalid path');
  }
  return resolved;
}

export function listPersonalFiles(personalDir) {
  fs.mkdirSync(personalDir, { recursive: true });
  const results = [];
  const walk = (dir, prefix = '') => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, rel);
      } else if (entry.isFile()) {
        const st = fs.statSync(full);
        const ext = path.extname(entry.name).toLowerCase();
        results.push({
          name: entry.name,
          path: rel,
          ext,
          mimeType: MIME_MAP[ext] || 'application/octet-stream',
          size: st.size,
          modifiedAt: st.mtime.toISOString(),
        });
      }
    }
  };
  walk(personalDir);
  return results.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
}

export function savePersonalFile(personalDir, filename, buffer) {
  fs.mkdirSync(personalDir, { recursive: true });
  const cleanName = path.basename(filename).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
  if (!cleanName) throw new Error('Invalid filename');
  const target = safeResolve(personalDir, cleanName);
  fs.writeFileSync(target, buffer);
  const st = fs.statSync(target);
  return { name: cleanName, path: cleanName, size: st.size, modifiedAt: st.mtime.toISOString() };
}

export function readPersonalFile(personalDir, relPath) {
  const target = safeResolve(personalDir, relPath);
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    throw new Error('File not found');
  }
  const ext = path.extname(target).toLowerCase();
  return {
    buffer: fs.readFileSync(target),
    mimeType: MIME_MAP[ext] || 'application/octet-stream',
    name: path.basename(target),
  };
}

export function deletePersonalFile(personalDir, relPath) {
  const target = safeResolve(personalDir, relPath);
  if (fs.existsSync(target) && fs.statSync(target).isFile()) {
    fs.unlinkSync(target);
    return { deleted: true };
  }
  throw new Error('File not found');
}
