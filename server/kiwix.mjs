import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ZIM_METADATA = [
  {
    match: /^wikipedia_en_top/i,
    title: 'Wikipedia Top 50,000 (English)',
    category: 'Encyclopedia',
    description: 'Top 50,000 English Wikipedia articles covering science, history, geography, engineering, biology, and core human knowledge.',
    icon: 'globe',
  },
  {
    match: /^wikipedia_en_chemistry/i,
    title: 'Wikipedia Chemistry (English)',
    category: 'Science',
    description: 'Offline English Wikipedia chemistry reference covering elements, compounds, reactions, organic chemistry, stoichiometry, and materials.',
    icon: 'chemistry',
  },
  {
    match: /^wikipedia_en_physics/i,
    title: 'Wikipedia Physics (English)',
    category: 'Science',
    description: 'Offline English Wikipedia physics reference covering mechanics, thermodynamics, electromagnetism, optics, electronics, and energy.',
    icon: 'physics',
  },
  {
    match: /^zimgit-medicine/i,
    title: 'Field Medicine & Health Library',
    category: 'Medical',
    description: 'Where There Is No Doctor, Where There Is No Dentist, WHO emergency surgical care, trauma, obstetrics, and sanitation manuals.',
    icon: 'medical',
  },
  {
    match: /^zimgit-food-preparation/i,
    title: 'Food Preservation & Preparation',
    category: 'Food & Cooking',
    description: 'Canning, curing, drying, fermentation, root cellaring, foraging, and off-grid food preparation references.',
    icon: 'food',
  },
  {
    match: /^zimgit-water/i,
    title: 'Water Purification & Sanitation',
    category: 'Water & Sanitation',
    description: 'Safe drinking water treatment, sand/charcoal filtration, rainwater harvesting, wells, and hygiene guides.',
    icon: 'water',
  },
  {
    match: /^zimgit-knots/i,
    title: 'Knots, Lashing & Rigging',
    category: 'Skills & Craft',
    description: 'Illustrated step-by-step knot tying, pioneering lashings, hitches, bends, and rescue ropework.',
    icon: 'knots',
  },
];

function describeZim(filename, bytes) {
  const base = filename.replace(/\.zim$/i, '');
  const meta = ZIM_METADATA.find((m) => m.match.test(base));
  return {
    filename,
    slug: base,
    title: meta ? meta.title : base.replace(/[_-]+/g, ' '),
    category: meta ? meta.category : 'Offline Wiki',
    description: meta ? meta.description : 'Local Kiwix ZIM archive ready for offline browsing and full-text search.',
    icon: meta ? meta.icon : 'book',
    bytes,
    mb: Number((bytes / 1_000_000).toFixed(1)),
    url: `/kiwix/content/${encodeURIComponent(base)}/`,
  };
}

export class KiwixManager {
  constructor(rootDir, port = 4174) {
    this.rootDir = rootDir;
    this.port = port;
    this.proc = null;
    this.running = false;
    this.error = null;
    this.binaryPath = null;
    this.zims = [];
    this.readyPromise = null;
    this.agent = new http.Agent({ keepAlive: true, maxSockets: 16, keepAliveMsecs: 30000 });
  }

  unpackBrotliBundle(bundlePath) {
    const extractDir = path.join(os.tmpdir(), 'offline-toolbox-bin', 'kiwix-4.0.0');
    const exePath = path.join(extractDir, 'kiwix-serve.exe');
    const markerPath = path.join(extractDir, '.bundle-mtime');
    const bundleStat = fs.statSync(bundlePath);
    const expectedStamp = `${bundleStat.size}:${Math.floor(bundleStat.mtimeMs)}`;

    if (fs.existsSync(exePath) && fs.existsSync(markerPath)) {
      if (fs.readFileSync(markerPath, 'utf8').trim() === expectedStamp) {
        return exePath;
      }
    }

    fs.mkdirSync(extractDir, { recursive: true });
    const raw = zlib.brotliDecompressSync(fs.readFileSync(bundlePath));
    const headerLen = raw.readUInt32BE(0);
    const manifest = JSON.parse(raw.subarray(4, 4 + headerLen).toString('utf8'));
    let offset = 4 + headerLen;
    for (const entry of manifest) {
      const target = path.join(extractDir, path.basename(entry.name));
      const tmp = `${target}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, raw.subarray(offset, offset + entry.size));
      try {
        fs.renameSync(tmp, target);
      } catch {
        fs.rmSync(tmp, { force: true });
      }
      offset += entry.size;
    }
    fs.writeFileSync(markerPath, expectedStamp, 'utf8');
    return exePath;
  }

  findBinary() {
    const isWin = process.platform === 'win32';
    const binName = isWin ? 'kiwix-serve.exe' : 'kiwix-serve';
    const kiwixDir = path.join(this.rootDir, 'bin', 'kiwix');
    const localBin = path.join(kiwixDir, binName);
    if (fs.existsSync(localBin)) return localBin;

    const bundlePath = path.join(kiwixDir, 'kiwix-win-x64.bundle.br');
    if (isWin && fs.existsSync(bundlePath)) {
      return this.unpackBrotliBundle(bundlePath);
    }

    if (fs.existsSync(kiwixDir)) {
      for (const entry of fs.readdirSync(kiwixDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          const nested = path.join(kiwixDir, entry.name, binName);
          if (fs.existsSync(nested)) return nested;
        }
      }
    }
    return null;
  }

  scanZims() {
    const zimsDir = path.join(this.rootDir, 'data', 'zims');
    if (!fs.existsSync(zimsDir)) return [];
    const files = fs
      .readdirSync(zimsDir)
      .filter((f) => f.toLowerCase().endsWith('.zim'))
      .sort();
    this.zims = files.map((f) => {
      const full = path.join(zimsDir, f);
      const st = fs.statSync(full);
      return { ...describeZim(f, st.size), fullPath: full };
    });
    return this.zims;
  }

  start() {
    this.readyPromise = this._startInternal();
    return this.readyPromise;
  }

  async waitUntilStarted(maxWaitMs = 2500) {
    if (this.running) return true;
    if (!this.readyPromise) return false;
    await Promise.race([
      this.readyPromise,
      new Promise((r) => setTimeout(r, maxWaitMs)),
    ]);
    return this.running;
  }

  async _startInternal() {
    this.stop();
    this.scanZims();
    this.binaryPath = this.findBinary();
    this.error = null;

    if (!this.binaryPath) {
      this.error = 'kiwix-serve binary not found in bin/kiwix/. Run `npm run setup` to download it.';
      return false;
    }
    if (this.zims.length === 0) {
      this.error = 'No .zim archives found in data/zims/. Run `npm run setup` or copy .zim files into data/zims/.';
      return false;
    }

    const args = [
      '--address=127.0.0.1',
      `--port=${this.port}`,
      '--urlRootLocation=/kiwix',
      '--threads=4',
      ...this.zims.map((z) => z.fullPath),
    ];

    try {
      this.proc = spawn(this.binaryPath, args, {
        cwd: path.dirname(this.binaryPath),
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });

      this.proc.on('exit', (code) => {
        this.running = false;
        if (code !== 0 && code !== null) {
          this.error = `kiwix-serve exited with code ${code}`;
        }
      });

      this.proc.on('error', (err) => {
        this.running = false;
        this.error = err.message;
      });

      // Wait briefly until port accepts HTTP
      const ready = await this.waitForReady(6000);
      this.running = ready;
      if (!ready && !this.error) {
        this.error = 'kiwix-serve did not respond in time.';
      }
      return ready;
    } catch (err) {
      this.error = err.message;
      return false;
    }
  }

  waitForReady(timeoutMs) {
    const start = Date.now();
    return new Promise((resolve) => {
      const attempt = () => {
        const req = http.get(`http://127.0.0.1:${this.port}/kiwix/`, (res) => {
          res.resume();
          resolve(true);
        });
        req.on('error', () => {
          if (Date.now() - start >= timeoutMs) return resolve(false);
          setTimeout(attempt, 200);
        });
        req.setTimeout(1000, () => req.destroy());
      };
      attempt();
    });
  }

  stop() {
    if (this.proc) {
      try {
        this.proc.kill();
      } catch {
        // ignore
      }
      this.proc = null;
    }
    this.running = false;
  }

  getStatus() {
    return {
      running: this.running,
      port: this.port,
      binaryFound: Boolean(this.binaryPath),
      error: this.error,
      zims: this.zims.map(({ fullPath, ...pub }) => pub),
    };
  }

  proxyRequest(req, res) {
    if (!this.running) {
      res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<html><body style="font-family:sans-serif;background:#111;color:#eee;padding:2rem;">
        <h2>Offline Wiki Engine Not Running</h2>
        <p>${this.error || 'Kiwix server is starting or no ZIM archives are loaded.'}</p>
      </body></html>`);
      return;
    }

    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: this.port,
        path: req.url,
        method: req.method,
        agent: this.agent,
        headers: {
          ...req.headers,
          host: `127.0.0.1:${this.port}`,
        },
      },
      (proxyRes) => {
        const headers = { ...proxyRes.headers };
        // Allow embedding inside our own same-origin iframe
        delete headers['x-frame-options'];
        delete headers['content-security-policy'];
        res.writeHead(proxyRes.statusCode || 200, headers);
        proxyRes.pipe(res);
      }
    );

    proxyReq.on('error', (err) => {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Kiwix proxy error: ${err.message}`);
      }
    });

    req.pipe(proxyReq);
  }

  async search(query, bookSlug = '', limit = 15) {
    if (!this.running || !query.trim()) return [];
    const params = new URLSearchParams({
      pattern: query.trim(),
      pageLength: String(limit),
    });
    if (bookSlug) params.set('content', bookSlug);

    const url = `http://127.0.0.1:${this.port}/kiwix/search?${params.toString()}`;
    return new Promise((resolve) => {
      const req = http.get(url, { agent: this.agent }, (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          if (body.length < 400_000) body += chunk;
        });
        res.on('end', () => {
          const results = [];
          // Parse Kiwix search HTML results cleanly
          const liRegex = /<li>([\s\S]*?)<\/li>/gi;
          let m;
          while ((m = liRegex.exec(body)) !== null && results.length < limit) {
            const block = m[1];
            const linkMatch = block.match(/<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
            if (!linkMatch) continue;
            const href = linkMatch[1];
            const title = linkMatch[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
            const citeMatch = block.match(/<cite[^>]*>([\s\S]*?)<\/cite>/i);
            const snippet = citeMatch
              ? citeMatch[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
              : '';
            const bookMatch = href.match(/\/kiwix\/content\/([^/]+)\//);
            const slug = bookMatch ? decodeURIComponent(bookMatch[1]) : bookSlug;
            const zimMeta = this.zims.find((z) => z.slug === slug);
            results.push({
              title,
              href: href.startsWith('/') ? href : `/kiwix/${href}`,
              snippet,
              zimSlug: slug,
              zimTitle: zimMeta ? zimMeta.title : slug,
            });
          }
          resolve(results);
        });
      });
      req.on('error', () => resolve([]));
      req.setTimeout(3500, () => {
        req.destroy();
        resolve([]);
      });
    });
  }
}
