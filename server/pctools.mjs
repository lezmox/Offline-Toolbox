import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { spawn, execFile } from 'node:child_process';

const IS_WIN = process.platform === 'win32';
const FFMPEG_BIN_NAME = IS_WIN ? 'ffmpeg.exe' : 'ffmpeg';
const FFMPEG_BR_NAME = IS_WIN ? 'ffmpeg.exe.br' : 'ffmpeg.br';
const FFMPEG_GZ_NAME = IS_WIN ? 'ffmpeg.exe.gz' : 'ffmpeg.gz';

export const MEDIA_TEMP_ROOT = path.join(os.tmpdir(), 'offline-toolbox-media');
const UPLOADS_DIR = path.join(MEDIA_TEMP_ROOT, 'uploads');
const OUTPUTS_DIR = path.join(MEDIA_TEMP_ROOT, 'outputs');
const FFMPEG_TMP_DIR = path.join(os.tmpdir(), 'offline-toolbox-bin');

const MAX_UPLOAD_BYTES = Math.floor(1.5 * 1024 * 1024 * 1024); // 1.5 GB
const TEMP_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

const MEDIA_MIME = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.avi': 'video/x-msvideo',
  '.ogv': 'video/ogg',
  '.ts': 'video/mp2t',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/opus',
  '.flac': 'audio/flac',
  '.gif': 'image/gif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const ffmpegCache = new Map();
let activeExtractPromise = null;
const uploadIndex = new Map();
let lastCleanupAt = 0;

function ensureTempDirs() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(OUTPUTS_DIR, { recursive: true });
}

function cleanupOldTempFiles() {
  const now = Date.now();
  if (now - lastCleanupAt < 10 * 60 * 1000) return;
  lastCleanupAt = now;
  for (const dir of [UPLOADS_DIR, OUTPUTS_DIR]) {
    if (!fs.existsSync(dir)) continue;
    try {
      for (const entry of fs.readdirSync(dir)) {
        const full = path.join(dir, entry);
        try {
          const st = fs.statSync(full);
          if (st.isFile() && now - st.mtimeMs > TEMP_MAX_AGE_MS) {
            fs.unlinkSync(full);
          }
        } catch {
          // ignore individual cleanup errors
        }
      }
    } catch {
      // ignore
    }
  }
}

function sanitizeFilename(raw, fallback = 'video.mp4') {
  let decoded = String(raw || '').trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep original if not URI-encoded
  }
  const base = path.basename(decoded).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim();
  if (!base || base === '.' || base === '..') return fallback;
  return base.slice(0, 180);
}

function cleanLocalPathInput(rawPath) {
  let s = String(rawPath || '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function getFfmpegVersion(binPath) {
  return new Promise((resolve) => {
    let out = '';
    let settled = false;
    let proc;
    try {
      proc = spawn(binPath, ['-version'], { windowsHide: true });
    } catch {
      resolve(null);
      return;
    }

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          proc.kill();
        } catch {
          // ignore
        }
        resolve(null);
      }
    }, 5000);

    const onData = (chunk) => {
      if (out.length < 2048) out += chunk.toString('utf8');
    };
    proc.stdout?.on('data', onData);
    proc.stderr?.on('data', onData);
    proc.on('error', () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    });
    proc.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        resolve(null);
        return;
      }
      const match = out.match(/ffmpeg version\s+([^\s,]+)/i);
      const rawVer = match ? match[1] : 'unknown';
      const cleanVer = rawVer.replace(/-essentials_build.*$/i, '').replace(/-full_build.*$/i, '');
      resolve(cleanVer);
    });
  });
}

async function extractBundledFfmpegArchive(archivePath, isBrotli) {
  fs.mkdirSync(FFMPEG_TMP_DIR, { recursive: true });
  const targetPath = path.join(FFMPEG_TMP_DIR, FFMPEG_BIN_NAME);
  const srcStat = fs.statSync(archivePath);

  if (fs.existsSync(targetPath)) {
    const existing = fs.statSync(targetPath);
    if (existing.isFile() && existing.size > 10_000_000 && existing.mtimeMs >= srcStat.mtimeMs) {
      return targetPath;
    }
  }

  if (activeExtractPromise) {
    return activeExtractPromise;
  }

  activeExtractPromise = (async () => {
    const tmpTarget = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
    try {
      await pipeline(
        fs.createReadStream(archivePath),
        isBrotli ? zlib.createBrotliDecompress() : zlib.createGunzip(),
        fs.createWriteStream(tmpTarget)
      );
      if (!IS_WIN) {
        fs.chmodSync(tmpTarget, 0o755);
      }
      try {
        fs.renameSync(tmpTarget, targetPath);
      } catch (err) {
        if (fs.existsSync(targetPath) && fs.statSync(targetPath).size > 10_000_000) {
          fs.rmSync(tmpTarget, { force: true });
          return targetPath;
        }
        throw err;
      }
      return targetPath;
    } catch (err) {
      fs.rmSync(tmpTarget, { force: true });
      throw err;
    } finally {
      activeExtractPromise = null;
    }
  })();

  return activeExtractPromise;
}

export async function ensureFfmpeg(rootDir) {
  const cached = ffmpegCache.get(rootDir);
  if (cached && cached.available) {
    if (cached.source === 'system-path' || (cached.path && fs.existsSync(cached.path))) {
      return cached;
    }
    ffmpegCache.delete(rootDir);
  }

  // 1. Check uncompressed bundled binary bin/ffmpeg/ffmpeg.exe
  const bundledBin = path.join(rootDir, 'bin', 'ffmpeg', FFMPEG_BIN_NAME);
  if (fs.existsSync(bundledBin)) {
    try {
      const st = fs.statSync(bundledBin);
      if (st.isFile() && st.size > 1_000_000) {
        const version = await getFfmpegVersion(bundledBin);
        if (version) {
          const res = {
            available: true,
            path: bundledBin,
            source: 'bundled-binary',
            version,
            tempBinDir: FFMPEG_TMP_DIR,
          };
          ffmpegCache.set(rootDir, res);
          return res;
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. Check system ffmpeg on PATH
  const sysVersion = await getFfmpegVersion('ffmpeg');
  if (sysVersion) {
    const res = {
      available: true,
      path: 'ffmpeg',
      source: 'system-path',
      version: sysVersion,
      tempBinDir: FFMPEG_TMP_DIR,
    };
    ffmpegCache.set(rootDir, res);
    return res;
  }

  // 3. Check Brotli-compressed bundled binary bin/ffmpeg/ffmpeg.exe.br
  const bundledBr = path.join(rootDir, 'bin', 'ffmpeg', FFMPEG_BR_NAME);
  if (fs.existsSync(bundledBr)) {
    try {
      const st = fs.statSync(bundledBr);
      if (st.isFile() && st.size > 1_000_000) {
        const extractedPath = await extractBundledFfmpegArchive(bundledBr, true);
        const version = await getFfmpegVersion(extractedPath);
        if (version) {
          const res = {
            available: true,
            path: extractedPath,
            source: 'bundled-br-cached',
            version,
            tempBinDir: FFMPEG_TMP_DIR,
          };
          ffmpegCache.set(rootDir, res);
          return res;
        }
      }
    } catch {
      // fall through
    }
  }

  // 4. Check gzip-compressed bundled binary bin/ffmpeg/ffmpeg.exe.gz
  const bundledGz = path.join(rootDir, 'bin', 'ffmpeg', FFMPEG_GZ_NAME);
  if (fs.existsSync(bundledGz)) {
    try {
      const st = fs.statSync(bundledGz);
      if (st.isFile() && st.size > 1_000_000) {
        const extractedPath = await extractBundledFfmpegArchive(bundledGz, false);
        const version = await getFfmpegVersion(extractedPath);
        if (version) {
          const res = {
            available: true,
            path: extractedPath,
            source: 'bundled-gz-cached',
            version,
            tempBinDir: FFMPEG_TMP_DIR,
          };
          ffmpegCache.set(rootDir, res);
          return res;
        }
      }
    } catch (err) {
      return {
        available: false,
        path: null,
        source: null,
        version: null,
        tempBinDir: FFMPEG_TMP_DIR,
        error: `Failed to extract bundled FFmpeg: ${err.message}`,
      };
    }
  }

  return {
    available: false,
    path: null,
    source: null,
    version: null,
    tempBinDir: FFMPEG_TMP_DIR,
    error: 'FFmpeg binary not found. Run "node scripts/download-pctools.mjs" to download bundled FFmpeg.',
  };
}

function getDrivesFallback(rootDir) {
  const drives = [];
  const mount = path.parse(path.resolve(rootDir)).root || (IS_WIN ? 'C:\\' : '/');
  try {
    const st = fs.statfsSync(mount);
    const totalBytes = Number(st.blocks) * Number(st.bsize);
    const freeBytes = Number(st.bavail) * Number(st.bsize);
    const usedBytes = Math.max(0, totalBytes - freeBytes);
    drives.push({
      mount,
      label: '',
      totalBytes,
      freeBytes,
      usedBytes,
      usedPercent: totalBytes > 0 ? Number(((usedBytes / totalBytes) * 100).toFixed(1)) : 0,
    });
  } catch {
    // ignore
  }
  return drives;
}

function getWindowsDrives() {
  return new Promise((resolve) => {
    const psCmd =
      'Get-CimInstance Win32_LogicalDisk -Filter "DriveType=2 OR DriveType=3" | Select-Object DeviceID,VolumeName,Size,FreeSpace,DriveType | ConvertTo-Json -Compress';
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', psCmd],
      { timeout: 4000, windowsHide: true, maxBuffer: 256 * 1024 },
      (err, stdout) => {
        if (err || !stdout || !stdout.trim()) {
          resolve(null);
          return;
        }
        try {
          const parsed = JSON.parse(stdout.trim());
          const list = Array.isArray(parsed) ? parsed : [parsed];
          const drives = list
            .filter((d) => d && d.DeviceID && Number(d.Size) > 0)
            .map((d) => {
              const totalBytes = Number(d.Size) || 0;
              const freeBytes = Number(d.FreeSpace) || 0;
              const usedBytes = Math.max(0, totalBytes - freeBytes);
              return {
                mount: `${d.DeviceID}\\`,
                label: d.VolumeName || (d.DriveType === 2 ? 'Removable' : 'Local Disk'),
                removable: d.DriveType === 2,
                totalBytes,
                freeBytes,
                usedBytes,
                usedPercent: totalBytes > 0 ? Number(((usedBytes / totalBytes) * 100).toFixed(1)) : 0,
              };
            });
          resolve(drives.length > 0 ? drives : null);
        } catch {
          resolve(null);
        }
      }
    );
  });
}

export async function getSystemInfo(rootDir) {
  const cpus = os.cpus() || [];
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = Math.max(0, totalMem - freeMem);

  const ifaces = os.networkInterfaces();
  const network = [];
  for (const [name, list] of Object.entries(ifaces)) {
    for (const entry of list || []) {
      if (entry.family === 'IPv4' || entry.family === 4) {
        network.push({
          interface: name,
          address: entry.address,
          netmask: entry.netmask,
          mac: entry.mac,
          internal: Boolean(entry.internal),
        });
      }
    }
  }

  let drives = IS_WIN ? await getWindowsDrives() : null;
  if (!drives || drives.length === 0) {
    drives = getDrivesFallback(rootDir);
  }

  return {
    hostname: os.hostname(),
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    uptimeSec: Math.floor(os.uptime()),
    nodeVersion: process.version,
    tempDir: os.tmpdir(),
    cpu: {
      model: cpus[0]?.model?.trim() || 'Unknown CPU',
      cores: cpus.length,
      speedMhz: cpus[0]?.speed || 0,
    },
    memory: {
      totalBytes: totalMem,
      freeBytes: freeMem,
      usedBytes: usedMem,
      usedPercent: totalMem > 0 ? Number(((usedMem / totalMem) * 100).toFixed(1)) : 0,
    },
    loadAvg: os.loadavg(),
    network,
    drives,
  };
}

function parseFfmpegProbeOutput(stderr) {
  let durationSec = 0;
  let bitrateKbps = null;
  let width = null;
  let height = null;
  let videoCodec = null;
  let audioCodec = null;
  let fps = null;

  const durMatch = stderr.match(/Duration:\s*(\d{2,}):(\d{2}):(\d{2}(?:\.\d+)?)/);
  if (durMatch) {
    durationSec =
      Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3]);
    durationSec = Number(durationSec.toFixed(3));
  }

  const brMatch = stderr.match(/bitrate:\s*(\d+)\s*kb\/s/i);
  if (brMatch) {
    bitrateKbps = Number(brMatch[1]);
  }

  const lines = stderr.split(/\r?\n/);
  for (const line of lines) {
    if (!videoCodec && /Stream #\d+:\d+.*:\s*Video:\s*/i.test(line)) {
      const codecMatch = line.match(/Video:\s*([a-zA-Z0-9_.-]+)/i);
      if (codecMatch) videoCodec = codecMatch[1].toLowerCase();

      // Match resolution like ", 1920x1080" (avoid matching hex or SAR/DAR inside brackets)
      const resMatches = line.match(/(?:,\s*|\s)(\d{2,5})x(\d{2,5})(?:[\s,\[]|$)/);
      if (resMatches) {
        width = Number(resMatches[1]);
        height = Number(resMatches[2]);
      }

      const fpsMatch = line.match(/(\d+(?:\.\d+)?)\s*(?:fps|tbr)/i);
      if (fpsMatch) {
        fps = Number(Number(fpsMatch[1]).toFixed(2));
      }
    }

    if (!audioCodec && /Stream #\d+:\d+.*:\s*Audio:\s*/i.test(line)) {
      const aMatch = line.match(/Audio:\s*([a-zA-Z0-9_.-]+)/i);
      if (aMatch) audioCodec = aMatch[1].toLowerCase();
    }
  }

  return { durationSec, width, height, videoCodec, audioCodec, fps, bitrateKbps };
}

function probeMedia(ffmpegPath, filePath) {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, ['-hide_banner', '-i', filePath], { windowsHide: true });
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          proc.kill();
        } catch {
          // ignore
        }
        reject(new Error('Media probe timed out'));
      }
    }, 15_000);

    proc.stderr.on('data', (chunk) => {
      if (stderr.length < 65_536) {
        stderr += chunk.toString('utf8');
      }
    });

    proc.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`FFmpeg probe failed: ${err.message}`));
      }
    });

    proc.on('close', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const meta = parseFfmpegProbeOutput(stderr);
      if (!meta.videoCodec && !meta.audioCodec && meta.durationSec === 0) {
        if (/Invalid data found|No such file|Permission denied/i.test(stderr)) {
          reject(new Error('Unsupported or unreadable media file'));
          return;
        }
      }
      resolve(meta);
    });
  });
}

function runFfmpeg(ffmpegPath, args, timeoutMs = 15 * 60 * 1000) {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, args, { windowsHide: true });
    let stderrTail = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          proc.kill();
        } catch {
          // ignore
        }
        reject(new Error('FFmpeg processing timed out'));
      }
    }, timeoutMs);

    proc.stderr.on('data', (chunk) => {
      stderrTail += chunk.toString('utf8');
      if (stderrTail.length > 8192) {
        stderrTail = stderrTail.slice(-8192);
      }
    });

    proc.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Failed to launch FFmpeg: ${err.message}`));
      }
    });

    proc.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        const lastLines = stderrTail
          .trim()
          .split(/\r?\n/)
          .filter(Boolean)
          .slice(-4)
          .join(' | ');
        reject(new Error(`FFmpeg exited with code ${code}: ${lastLines || 'Unknown error'}`));
        return;
      }
      resolve({ stderr: stderrTail });
    });
  });
}

function resolveUploadedFile(fileId) {
  if (!/^[a-f0-9]{16}$/.test(String(fileId || ''))) {
    throw new Error('Invalid fileId');
  }
  const indexed = uploadIndex.get(fileId);
  if (indexed && fs.existsSync(indexed.filePath)) {
    return indexed;
  }
  ensureTempDirs();
  const prefix = `${fileId}__`;
  const match = fs.readdirSync(UPLOADS_DIR).find((f) => f.startsWith(prefix));
  if (!match) {
    throw new Error('Uploaded file not found or expired');
  }
  const entry = {
    fileId,
    name: match.slice(prefix.length),
    filePath: path.join(UPLOADS_DIR, match),
  };
  uploadIndex.set(fileId, entry);
  return entry;
}

function resolveSourceFile({ fileId, localPath }) {
  if (fileId) {
    const entry = resolveUploadedFile(fileId);
    const st = fs.statSync(entry.filePath);
    return {
      filePath: entry.filePath,
      name: entry.name,
      size: st.size,
      isLocal: false,
    };
  }
  if (localPath) {
    const cleaned = cleanLocalPathInput(localPath);
    if (!cleaned) throw new Error('localPath is required');
    const resolved = path.resolve(cleaned);
    if (!fs.existsSync(resolved)) {
      throw new Error(`File not found: ${resolved}`);
    }
    const st = fs.statSync(resolved);
    if (!st.isFile()) {
      throw new Error('Path must point to a file, not a directory');
    }
    return {
      filePath: resolved,
      name: path.basename(resolved),
      size: st.size,
      isLocal: true,
    };
  }
  throw new Error('Either fileId or localPath is required');
}

function streamFileWithRange(req, res, filePath, options = {}) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('File not found');
    return;
  }
  const st = fs.statSync(filePath);
  if (!st.isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not a file');
    return;
  }

  const total = st.size;
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MEDIA_MIME[ext] || 'application/octet-stream';
  const baseHeaders = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  };

  if (options.download) {
    const dlName = sanitizeFilename(options.downloadName || path.basename(filePath));
    baseHeaders['Content-Disposition'] = `attachment; filename="${dlName.replace(/"/g, '')}"`;
  }

  const rangeHeader = req.headers.range;
  if (rangeHeader && !options.download) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader).trim());
    if (!match) {
      res.writeHead(416, { 'Content-Range': `bytes */${total}` });
      res.end();
      return;
    }

    let start = match[1] === '' ? null : Number(match[1]);
    let end = match[2] === '' ? null : Number(match[2]);

    if (start === null && end !== null) {
      // Suffix byte range: bytes=-500
      start = Math.max(0, total - end);
      end = total - 1;
    } else {
      start = start ?? 0;
      end = end === null ? total - 1 : Math.min(end, total - 1);
    }

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
      res.writeHead(416, { 'Content-Range': `bytes */${total}` });
      res.end();
      return;
    }

    const chunkSize = end - start + 1;
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(chunkSize),
    });

    const stream = fs.createReadStream(filePath, { start, end });
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    res.on('close', () => stream.destroy());
    stream.pipe(res);
    return;
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Content-Length': String(total),
  });
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}

function fmtSec(n) {
  return Math.max(0, Number(n) || 0).toFixed(3);
}

function formatReadableCommand(args) {
  const quote = (v) => (/[\s"'&|<>]/.test(v) ? `"${v}"` : v);
  return `ffmpeg ${args.map((a, idx) => {
    if (idx > 0 && (args[idx - 1] === '-i' || idx === args.length - 1)) {
      return quote(path.basename(a));
    }
    return quote(a);
  }).join(' ')}`;
}

function audioCopyExtension(audioCodec) {
  const c = String(audioCodec || '').toLowerCase();
  if (c.includes('aac')) return '.m4a';
  if (c.includes('mp3')) return '.mp3';
  if (c.includes('opus')) return '.opus';
  if (c.includes('vorbis')) return '.ogg';
  if (c.includes('flac')) return '.flac';
  if (c.includes('pcm')) return '.wav';
  return '.mka';
}

function streamUploadToDisk(req, destPath) {
  return new Promise((resolve, reject) => {
    const out = fs.createWriteStream(destPath);
    let bytes = 0;
    let failed = false;

    const fail = (err) => {
      if (failed) return;
      failed = true;
      try {
        out.destroy();
      } catch {
        // ignore
      }
      fs.rmSync(destPath, { force: true });
      reject(err);
    };

    req.on('data', (chunk) => {
      if (failed) return;
      bytes += chunk.length;
      if (bytes > MAX_UPLOAD_BYTES) {
        req.destroy();
        const err = new Error('Upload exceeds 1.5 GB limit. Use Direct Local Path mode for larger files.');
        err.statusCode = 413;
        fail(err);
        return;
      }
      if (!out.write(chunk)) {
        req.pause();
        out.once('drain', () => req.resume());
      }
    });

    req.on('end', () => {
      if (failed) return;
      if (bytes === 0) {
        fail(new Error('Empty upload body'));
        return;
      }
      out.end(() => resolve(bytes));
    });

    req.on('aborted', () => fail(new Error('Upload aborted by client')));
    req.on('error', fail);
    out.on('error', fail);
  });
}

export async function handlePcToolsApi(req, res, parsedUrl, rootDir, helpers) {
  const { pathname, searchParams } = parsedUrl;
  if (!pathname.startsWith('/api/pc-tools/')) {
    return false;
  }

  const { sendJson, readJsonBody } = helpers;

  try {
    // 1. FFmpeg engine status
    if (pathname === '/api/pc-tools/status' && req.method === 'GET') {
      const ff = await ensureFfmpeg(rootDir);
      sendJson(res, 200, {
        ffmpegAvailable: ff.available,
        ffmpegSource: ff.source,
        ffmpegVersion: ff.version,
        tempDir: MEDIA_TEMP_ROOT,
        error: ff.error || null,
      });
      return true;
    }

    // 2. Host PC hardware diagnostics
    if (pathname === '/api/pc-tools/sysinfo' && req.method === 'GET') {
      const info = await getSystemInfo(rootDir);
      sendJson(res, 200, info);
      return true;
    }

    // 3. Stream raw binary media upload directly to os.tmpdir()
    if (pathname === '/api/pc-tools/media/upload' && req.method === 'POST') {
      ensureTempDirs();
      cleanupOldTempFiles();

      const ff = await ensureFfmpeg(rootDir);
      if (!ff.available) {
        sendJson(res, 503, { error: ff.error || 'FFmpeg is unavailable' });
        return true;
      }

      const cleanName = sanitizeFilename(req.headers['x-file-name'], 'video.mp4');
      const fileId = crypto.randomBytes(8).toString('hex');
      const destPath = path.join(UPLOADS_DIR, `${fileId}__${cleanName}`);

      const size = await streamUploadToDisk(req, destPath);
      uploadIndex.set(fileId, { fileId, name: cleanName, filePath: destPath });

      let probe;
      try {
        probe = await probeMedia(ff.path, destPath);
      } catch (err) {
        fs.rmSync(destPath, { force: true });
        uploadIndex.delete(fileId);
        sendJson(res, 400, { error: err.message || 'Could not probe uploaded media' });
        return true;
      }

      sendJson(res, 200, {
        fileId,
        name: cleanName,
        size,
        durationSec: probe.durationSec,
        width: probe.width,
        height: probe.height,
        videoCodec: probe.videoCodec,
        audioCodec: probe.audioCodec,
        fps: probe.fps,
        bitrateKbps: probe.bitrateKbps,
        previewUrl: `/api/pc-tools/media/stream?fileId=${encodeURIComponent(fileId)}`,
      });
      return true;
    }

    // 4. Probe local disk media path without copying
    if (pathname === '/api/pc-tools/media/probe-local' && req.method === 'POST') {
      const ff = await ensureFfmpeg(rootDir);
      if (!ff.available) {
        sendJson(res, 503, { error: ff.error || 'FFmpeg is unavailable' });
        return true;
      }

      const body = await readJsonBody(req);
      const source = resolveSourceFile({ localPath: body.localPath });
      const probe = await probeMedia(ff.path, source.filePath);

      sendJson(res, 200, {
        localPath: source.filePath,
        name: source.name,
        size: source.size,
        durationSec: probe.durationSec,
        width: probe.width,
        height: probe.height,
        videoCodec: probe.videoCodec,
        audioCodec: probe.audioCodec,
        fps: probe.fps,
        bitrateKbps: probe.bitrateKbps,
        previewUrl: `/api/pc-tools/media/stream?localPath=${encodeURIComponent(source.filePath)}`,
      });
      return true;
    }

    // 5. HTTP Range streaming for <video> scrubbing
    if (pathname === '/api/pc-tools/media/stream' && req.method === 'GET') {
      const fileId = searchParams.get('fileId') || '';
      const localPath = searchParams.get('localPath') || '';
      const source = resolveSourceFile({ fileId: fileId || null, localPath: localPath || null });
      streamFileWithRange(req, res, source.filePath, { download: false });
      return true;
    }

    // 6. Native FFmpeg media processing
    if (pathname === '/api/pc-tools/media/process' && req.method === 'POST') {
      ensureTempDirs();
      cleanupOldTempFiles();

      const ff = await ensureFfmpeg(rootDir);
      if (!ff.available) {
        sendJson(res, 503, { error: ff.error || 'FFmpeg is unavailable' });
        return true;
      }

      const body = await readJsonBody(req);
      const mode = String(body.mode || 'cut-lossless');
      const allowedModes = new Set([
        'cut-lossless',
        'cut-accurate',
        'compress',
        'audio',
        'gif',
        'frame',
      ]);
      if (!allowedModes.has(mode)) {
        sendJson(res, 400, { error: `Unsupported mode: ${mode}` });
        return true;
      }

      const source = resolveSourceFile({
        fileId: body.fileId || null,
        localPath: body.localPath || null,
      });

      const startSec = Math.max(0, Number(body.startSec) || 0);
      const rawEnd = body.endSec !== undefined && body.endSec !== null && body.endSec !== ''
        ? Number(body.endSec)
        : null;
      const hasEnd = rawEnd !== null && Number.isFinite(rawEnd) && rawEnd > 0;
      if (hasEnd && rawEnd <= startSec) {
        sendJson(res, 400, { error: 'End timestamp must be greater than start timestamp' });
        return true;
      }

      const crfDefault = mode === 'compress' ? 26 : 22;
      const crf = Math.min(38, Math.max(14, Math.round(Number(body.crf) || crfDefault)));
      const maxHeight = body.maxHeight ? Math.min(2160, Math.max(144, Math.round(Number(body.maxHeight)))) : 0;
      const mute = Boolean(body.mute);
      const useTrim = body.useTrim !== false;

      const baseStem = path
        .basename(source.name, path.extname(source.name))
        .replace(/[^a-zA-Z0-9._-]+/g, '_')
        .slice(0, 60) || 'media';
      const tag = crypto.randomBytes(3).toString('hex');
      const inputExt = path.extname(source.name).toLowerCase();

      const args = ['-hide_banner', '-y'];
      let outExt = '.mp4';
      let suffix = mode;
      let mediaKind = 'video';

      const appendTrimArgs = () => {
        if (startSec > 0) args.push('-ss', fmtSec(startSec));
        if (hasEnd) args.push('-to', fmtSec(rawEnd));
      };

      if (mode === 'cut-lossless') {
        const keepContainer = inputExt === '.webm' || inputExt === '.mkv';
        outExt = keepContainer ? inputExt : '.mp4';
        suffix = 'cut';
        appendTrimArgs();
        args.push('-i', source.filePath);
        if (mute) {
          args.push('-map', '0:v?', '-an');
        } else {
          args.push('-map', '0:v?', '-map', '0:a?');
        }
        args.push('-c', 'copy', '-avoid_negative_ts', 'make_zero');
        if (outExt === '.mp4') {
          args.push('-movflags', '+faststart');
        }
      } else if (mode === 'cut-accurate') {
        outExt = '.mp4';
        suffix = 'trim';
        appendTrimArgs();
        args.push(
          '-i',
          source.filePath,
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-crf',
          String(crf),
          '-pix_fmt',
          'yuv420p'
        );
        if (mute) {
          args.push('-an');
        } else {
          args.push('-c:a', 'aac', '-b:a', '128k');
        }
        args.push('-movflags', '+faststart');
      } else if (mode === 'compress') {
        outExt = '.mp4';
        suffix = maxHeight ? `${maxHeight}p` : 'compressed';
        if (useTrim) appendTrimArgs();
        args.push('-i', source.filePath);
        if (maxHeight > 0) {
          args.push('-vf', `scale=-2:'min(${maxHeight},ih)'`);
        }
        args.push(
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-crf',
          String(crf),
          '-pix_fmt',
          'yuv420p'
        );
        if (mute) {
          args.push('-an');
        } else {
          args.push('-c:a', 'aac', '-b:a', '128k');
        }
        args.push('-movflags', '+faststart');
      } else if (mode === 'audio') {
        mediaKind = 'audio';
        const fmt = ['mp3', 'wav', 'm4a', 'copy'].includes(body.audioFormat)
          ? body.audioFormat
          : 'mp3';
        suffix = 'audio';
        if (useTrim) appendTrimArgs();
        args.push('-i', source.filePath, '-vn');
        if (fmt === 'mp3') {
          outExt = '.mp3';
          args.push('-c:a', 'libmp3lame', '-q:a', '2');
        } else if (fmt === 'wav') {
          outExt = '.wav';
          args.push('-c:a', 'pcm_s16le');
        } else if (fmt === 'm4a') {
          outExt = '.m4a';
          args.push('-c:a', 'aac', '-b:a', '192k');
        } else {
          const probe = await probeMedia(ff.path, source.filePath).catch(() => ({}));
          outExt = audioCopyExtension(probe.audioCodec);
          args.push('-c:a', 'copy');
        }
      } else if (mode === 'gif') {
        mediaKind = 'image';
        outExt = '.gif';
        suffix = 'clip';
        const gifFps = Math.min(24, Math.max(5, Math.round(Number(body.gifFps) || 12)));
        const gifWidth = Math.min(960, Math.max(160, Math.round(Number(body.gifWidth) || 480)));
        appendTrimArgs();
        args.push(
          '-i',
          source.filePath,
          '-vf',
          `fps=${gifFps},scale=${gifWidth}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5`,
          '-loop',
          '0'
        );
      } else if (mode === 'frame') {
        mediaKind = 'image';
        const frameFmt = body.frameFormat === 'jpg' ? 'jpg' : 'png';
        outExt = `.${frameFmt}`;
        suffix = 'frame';
        const ts = Math.max(
          0,
          Number(body.timestampSec !== undefined ? body.timestampSec : startSec) || 0
        );
        args.push('-ss', fmtSec(ts), '-i', source.filePath, '-frames:v', '1');
        if (frameFmt === 'jpg') {
          args.push('-q:v', '2');
        }
      }

      const outputFile = `${baseStem}_${suffix}_${tag}${outExt}`;
      const outputPath = path.join(OUTPUTS_DIR, outputFile);
      args.push(outputPath);

      const startedAt = Date.now();
      try {
        await runFfmpeg(ff.path, args);
      } catch (err) {
        fs.rmSync(outputPath, { force: true });
        throw err;
      }

      if (!fs.existsSync(outputPath)) {
        throw new Error('FFmpeg completed without producing an output file');
      }

      const elapsedMs = Date.now() - startedAt;
      const sizeBytes = fs.statSync(outputPath).size;
      const inputSizeBytes = source.size;
      const savedPercent =
        inputSizeBytes > 0
          ? Number((((inputSizeBytes - sizeBytes) / inputSizeBytes) * 100).toFixed(1))
          : 0;

      sendJson(res, 200, {
        outputFile,
        downloadUrl: `/api/pc-tools/media/output/${encodeURIComponent(outputFile)}?download=1`,
        previewUrl: `/api/pc-tools/media/output/${encodeURIComponent(outputFile)}`,
        mediaKind,
        sizeBytes,
        inputSizeBytes,
        elapsedMs,
        savedPercent,
        command: formatReadableCommand(args),
      });
      return true;
    }

    // 7. Serve / download processed output file
    if (pathname.startsWith('/api/pc-tools/media/output/') && req.method === 'GET') {
      const rawName = decodeURIComponent(pathname.slice('/api/pc-tools/media/output/'.length));
      if (!rawName || rawName.includes('/') || rawName.includes('\\') || rawName.includes('..')) {
        sendJson(res, 400, { error: 'Invalid output filename' });
        return true;
      }
      const resolved = path.resolve(OUTPUTS_DIR, rawName);
      if (!resolved.startsWith(path.resolve(OUTPUTS_DIR) + path.sep)) {
        sendJson(res, 403, { error: 'Forbidden path' });
        return true;
      }
      const download = searchParams.get('download') === '1';
      streamFileWithRange(req, res, resolved, { download, downloadName: rawName });
      return true;
    }

    sendJson(res, 404, { error: `Unknown PC Tools route: ${pathname}` });
    return true;
  } catch (err) {
    const code = err?.statusCode || 400;
    sendJson(res, code, { error: err?.message || 'PC Tools request failed' });
    return true;
  }
}
