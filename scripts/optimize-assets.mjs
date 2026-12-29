import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function packKiwixBundle() {
  const dir = path.join(ROOT_DIR, 'bin', 'kiwix');
  const bundlePath = path.join(dir, 'kiwix-win-x64.bundle.br');
  if (!fs.existsSync(dir)) return;

  const binFiles = fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase() === 'kiwix-serve.exe' || f.toLowerCase().endsWith('.dll'))
    .sort();

  if (binFiles.length === 0) {
    if (fs.existsSync(bundlePath)) {
      console.log(`[kiwix] Already Brotli-packed (${(fs.statSync(bundlePath).size / 1e6).toFixed(2)} MB)`);
    }
    return;
  }

  const manifest = [];
  const buffers = [];
  let rawBytes = 0;
  for (const name of binFiles) {
    const data = fs.readFileSync(path.join(dir, name));
    manifest.push({ name, size: data.length });
    buffers.push(data);
    rawBytes += data.length;
  }

  const headerBuf = Buffer.from(JSON.stringify(manifest), 'utf8');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(headerBuf.length, 0);
  const combined = Buffer.concat([lenBuf, headerBuf, ...buffers]);

  console.log(`[kiwix] Packing ${binFiles.length} files (${(rawBytes / 1e6).toFixed(2)} MB) with Brotli-9...`);
  const compressed = zlib.brotliCompressSync(combined, {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 },
  });
  fs.writeFileSync(bundlePath, compressed);

  // Verify round-trip decompression before removing loose files
  const check = zlib.brotliDecompressSync(fs.readFileSync(bundlePath));
  if (check.length !== combined.length) {
    fs.rmSync(bundlePath, { force: true });
    throw new Error('Kiwix Brotli bundle integrity check failed');
  }

  for (const name of binFiles) {
    fs.unlinkSync(path.join(dir, name));
  }
  console.log(
    `[kiwix] Packed -> ${(compressed.length / 1e6).toFixed(2)} MB (saved ${((rawBytes - compressed.length) / 1e6).toFixed(2)} MB)`
  );
}

function recompressFfmpegBrotli() {
  const dir = path.join(ROOT_DIR, 'bin', 'ffmpeg');
  const gzPath = path.join(dir, 'ffmpeg.exe.gz');
  const brPath = path.join(dir, 'ffmpeg.exe.br');
  if (fs.existsSync(brPath) && !fs.existsSync(gzPath)) {
    console.log(`[ffmpeg] Already Brotli-packed (${(fs.statSync(brPath).size / 1e6).toFixed(2)} MB)`);
    return;
  }
  if (!fs.existsSync(gzPath)) return;

  const gzSize = fs.statSync(gzPath).size;
  const raw = zlib.gunzipSync(fs.readFileSync(gzPath));
  console.log(`[ffmpeg] Recompressing ${(raw.length / 1e6).toFixed(2)} MB (was ${(gzSize / 1e6).toFixed(2)} MB gz) with Brotli-9...`);
  const br = zlib.brotliCompressSync(raw, {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 },
  });
  fs.writeFileSync(brPath, br);

  const check = zlib.brotliDecompressSync(fs.readFileSync(brPath));
  if (check.length !== raw.length) {
    fs.rmSync(brPath, { force: true });
    throw new Error('FFmpeg Brotli integrity check failed');
  }

  fs.unlinkSync(gzPath);
  console.log(
    `[ffmpeg] Packed -> ${(br.length / 1e6).toFixed(2)} MB (saved ${((gzSize - br.length) / 1e6).toFixed(2)} MB vs gzip)`
  );
}

packKiwixBundle();
recompressFfmpegBrotli();
