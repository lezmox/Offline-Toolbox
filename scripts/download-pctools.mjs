import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const BIN_FFMPEG = path.join(ROOT_DIR, 'bin', 'ffmpeg');
const VENDOR_DIR = path.join(ROOT_DIR, 'public', 'vendor');

fs.mkdirSync(BIN_FFMPEG, { recursive: true });
fs.mkdirSync(VENDOR_DIR, { recursive: true });

const ASSETS = [
  {
    label: 'bin/ffmpeg/ffmpeg.exe.gz',
    url: 'https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-win32-x64.gz',
    dest: path.join(BIN_FFMPEG, 'ffmpeg.exe.gz'),
    minBytes: 15_000_000,
    isGzip: true,
  },
  {
    label: 'public/vendor/pdf-lib.min.js',
    url: 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
    dest: path.join(VENDOR_DIR, 'pdf-lib.min.js'),
    minBytes: 200_000,
    isGzip: false,
  },
  {
    label: 'public/vendor/fflate.js',
    url: 'https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js',
    dest: path.join(VENDOR_DIR, 'fflate.js'),
    minBytes: 10_000,
    isGzip: false,
  },
];

function fmtSize(bytes) {
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(2)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(1)} KB`;
  return `${bytes} B`;
}

function isValidAsset(filePath, minBytes, isGzip) {
  if (!fs.existsSync(filePath)) return false;
  const st = fs.statSync(filePath);
  if (!st.isFile() || st.size < minBytes) return false;

  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(64);
    const bytesRead = fs.readSync(fd, header, 0, 64, 0);
    if (bytesRead < 2) return false;
    if (isGzip) {
      return header[0] === 0x1f && header[1] === 0x8b;
    }
    const textStart = header.subarray(0, bytesRead).toString('utf8').trimStart().toLowerCase();
    if (textStart.startsWith('<!doctype') || textStart.startsWith('<html')) {
      return false;
    }
    return true;
  } finally {
    fs.closeSync(fd);
  }
}

async function downloadAsset(asset) {
  if (isValidAsset(asset.dest, asset.minBytes, asset.isGzip)) {
    const size = fs.statSync(asset.dest).size;
    console.log(`[skip] ${asset.label} (${fmtSize(size)})`);
    return { ...asset, size, skipped: true };
  }

  const tmpPath = `${asset.dest}.part`;
  fs.rmSync(tmpPath, { force: true });
  console.log(`[get]  ${asset.label} <- ${asset.url}`);

  const res = await fetch(asset.url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'Offline-Toolbox/1.0' },
  });
  if (!res.ok || !res.body) {
    throw new Error(`HTTP ${res.status} downloading ${asset.url}`);
  }

  const total = Number(res.headers.get('content-length') || 0);
  const fileStream = fs.createWriteStream(tmpPath);
  const reader = res.body.getReader();
  let downloaded = 0;
  let lastLog = Date.now();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      downloaded += value.byteLength;
      if (!fileStream.write(value)) {
        await new Promise((resolve) => fileStream.once('drain', resolve));
      }
      if (Date.now() - lastLog > 4000) {
        const pct = total ? ` (${((downloaded / total) * 100).toFixed(0)}%)` : '';
        console.log(`       ${asset.label}: ${fmtSize(downloaded)}${pct}`);
        lastLog = Date.now();
      }
    }

    await new Promise((resolve, reject) => {
      fileStream.on('error', reject);
      fileStream.end(resolve);
    });

    if (!isValidAsset(tmpPath, asset.minBytes, asset.isGzip)) {
      throw new Error(`Downloaded file failed integrity check: ${asset.label} (${downloaded} bytes)`);
    }

    fs.renameSync(tmpPath, asset.dest);
    console.log(`[done] ${asset.label}: ${fmtSize(downloaded)} (${downloaded} bytes)`);
    return { ...asset, size: downloaded, skipped: false };
  } catch (err) {
    try {
      fileStream.destroy();
    } catch {
      // ignore
    }
    fs.rmSync(tmpPath, { force: true });
    throw err;
  }
}

async function main() {
  const results = [];
  for (const asset of ASSETS) {
    results.push(await downloadAsset(asset));
  }

  console.log('\nPC Tools assets verified:');
  let totalBytes = 0;
  for (const r of results) {
    totalBytes += r.size;
    console.log(`  - ${r.label}: ${fmtSize(r.size)} (${r.size.toLocaleString()} bytes)`);
  }
  console.log(`  Total: ${fmtSize(totalBytes)} (${totalBytes.toLocaleString()} bytes)`);
}

main().catch((err) => {
  console.error('[FATAL]', err.message || err);
  process.exit(1);
});
