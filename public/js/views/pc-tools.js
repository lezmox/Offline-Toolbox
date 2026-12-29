// Offline PC Tools Workbench — 100% local, zero cloud uploads, zero external URLs

// ============================================================================
// Crisp 1.5px Stroke Inline SVG Icons
// ============================================================================
const svg = (d, size = 15) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const ICONS = {
  film: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>', 15),
  pdf: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 13h6M9 17h4"/>', 15),
  image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>', 15),
  archive: svg('<path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8"/><rect x="1" y="3" width="22" height="5" rx="1"/><path d="M10 12h4"/>', 15),
  qr: svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM19 14h2M14 20h7M19 17v3"/>', 15),
  code: svg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 15),
  cpu: svg('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>', 15),
  upload: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', 18),
  download: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', 14),
  copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 14),
  refresh: svg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', 14),
  up: svg('<polyline points="18 15 12 9 6 15"/>', 13),
  down: svg('<polyline points="6 9 12 15 18 9"/>', 13),
  x: svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 13),
  check: svg('<polyline points="20 6 9 17 4 12"/>', 13),
  alert: svg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', 14),
};

// ============================================================================
// Shared Utilities
// ============================================================================
function fmtBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n < 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)} ${units[i]}`;
}

function fmtUptime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0 || d > 0) parts.push(`${h}h`);
  parts.push(`${m}m`);
  return parts.join(' ');
}

function stripExt(name) {
  return String(name || 'file').replace(/\.[^.]+$/, '');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadText(text, filename, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([text], { type: mime }), filename);
}

async function copyText(text, ctx, label = 'Copied to clipboard') {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      throw new Error('fallback');
    }
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  ctx.toast(label);
}

function bindDropzone(zoneEl, inputEl, onFiles) {
  if (!zoneEl || !inputEl) return;
  zoneEl.addEventListener('click', () => inputEl.click());
  zoneEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputEl.click();
    }
  });
  ['dragenter', 'dragover'].forEach((ev) => {
    zoneEl.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      zoneEl.classList.add('drag-over');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    zoneEl.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      zoneEl.classList.remove('drag-over');
    });
  });
  zoneEl.addEventListener('drop', (e) => {
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length) onFiles(files);
  });
  inputEl.addEventListener('change', () => {
    const files = Array.from(inputEl.files || []);
    inputEl.value = '';
    if (files.length) onFiles(files);
  });
}

// ============================================================================
// Pure-JS RFC 1321 MD5 (Binary-Safe Uint8Array)
// ============================================================================
const MD5_S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
];
const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0);

function md5Bytes(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const len = bytes.length;
  const bitLen = len * 8;
  const paddedLen = (((len + 8) >> 6) + 1) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(paddedLen - 8, bitLen >>> 0, true);
  dv.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;
  const M = new Uint32Array(16);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) M[i] = dv.getUint32(offset + i * 4, true);
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    for (let i = 0; i < 64; i++) {
      let F;
      let g;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (A + F + MD5_K[i] + M[g]) >>> 0;
      const s = MD5_S[i];
      const rot = ((sum << s) | (sum >>> (32 - s))) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + rot) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const outDv = new DataView(out.buffer);
  outDv.setUint32(0, a0, true);
  outDv.setUint32(4, b0, true);
  outDv.setUint32(8, c0, true);
  outDv.setUint32(12, d0, true);
  return Array.from(out, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function digestHex(algo, buffer) {
  if (!window.crypto?.subtle) return null;
  const hash = await window.crypto.subtle.digest(algo, buffer);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

// ============================================================================
// Pure-JS ISO/IEC 18004 QR Code Encoder (Versions 1–10, Byte Mode, ECC Level M)
// ============================================================================
const QR_M_SPECS = [
  null,
  { ver: 1, size: 21, total: 26, data: 16, ecPer: 10, g1: 1, g1Data: 16, g2: 0, g2Data: 0, cap: 14, align: [] },
  { ver: 2, size: 25, total: 44, data: 28, ecPer: 16, g1: 1, g1Data: 28, g2: 0, g2Data: 0, cap: 26, align: [6, 18] },
  { ver: 3, size: 29, total: 70, data: 44, ecPer: 26, g1: 1, g1Data: 44, g2: 0, g2Data: 0, cap: 42, align: [6, 22] },
  { ver: 4, size: 33, total: 100, data: 64, ecPer: 18, g1: 2, g1Data: 32, g2: 0, g2Data: 0, cap: 62, align: [6, 26] },
  { ver: 5, size: 37, total: 134, data: 86, ecPer: 24, g1: 2, g1Data: 43, g2: 0, g2Data: 0, cap: 84, align: [6, 30] },
  { ver: 6, size: 41, total: 172, data: 108, ecPer: 16, g1: 4, g1Data: 27, g2: 0, g2Data: 0, cap: 106, align: [6, 34] },
  { ver: 7, size: 45, total: 196, data: 124, ecPer: 18, g1: 4, g1Data: 31, g2: 0, g2Data: 0, cap: 122, align: [6, 22, 38] },
  { ver: 8, size: 49, total: 242, data: 154, ecPer: 22, g1: 2, g1Data: 38, g2: 2, g2Data: 39, cap: 152, align: [6, 24, 42] },
  { ver: 9, size: 53, total: 292, data: 182, ecPer: 22, g1: 3, g1Data: 36, g2: 2, g2Data: 37, cap: 180, align: [6, 26, 46] },
  { ver: 10, size: 57, total: 346, data: 216, ecPer: 26, g1: 4, g1Data: 43, g2: 1, g2Data: 44, cap: 213, align: [6, 28, 50] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

function qrFormatBits(mask) {
  // ECC Level M = 00
  const data = mask & 7;
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if (rem & (1 << (i + 10))) rem ^= 0x537 << i;
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function qrVersionBits(ver) {
  let rem = ver << 12;
  for (let i = 5; i >= 0; i--) {
    if (rem & (1 << (i + 12))) rem ^= 0x1f25 << i;
  }
  return (ver << 12) | rem;
}

function qrMaskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
    case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
    case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    default: return false;
  }
}

function qrPenalty(mat) {
  const n = mat.length;
  let score = 0;
  // N1: runs of >= 5 same color
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (mat[r][c] === mat[r - 1][c]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  // N2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
    }
  }
  // N3: finder-like 1:1:3:1:1 with 4 light modules on either side
  const matchPat = (get, len) => {
    let hits = 0;
    for (let i = 0; i <= len - 11; i++) {
      const p1 =
        get(i) === 1 && get(i + 1) === 0 && get(i + 2) === 1 && get(i + 3) === 1 &&
        get(i + 4) === 1 && get(i + 5) === 0 && get(i + 6) === 1 &&
        get(i + 7) === 0 && get(i + 8) === 0 && get(i + 9) === 0 && get(i + 10) === 0;
      const p2 =
        get(i) === 0 && get(i + 1) === 0 && get(i + 2) === 0 && get(i + 3) === 0 &&
        get(i + 4) === 1 && get(i + 5) === 0 && get(i + 6) === 1 && get(i + 7) === 1 &&
        get(i + 8) === 1 && get(i + 9) === 0 && get(i + 10) === 1;
      if (p1 || p2) hits++;
    }
    return hits * 40;
  };
  for (let r = 0; r < n; r++) score += matchPat((c) => mat[r][c], n);
  for (let c = 0; c < n; c++) score += matchPat((r) => mat[r][c], n);
  // N4: dark ratio balance
  let dark = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mat[r][c]) dark++;
  const pct = (dark * 100) / (n * n);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  score += k * 10;
  return score;
}

function encodeQrCode(text) {
  const payload = new TextEncoder().encode(String(text || ''));
  if (payload.length === 0) throw new Error('Enter content to generate a QR code.');
  let spec = null;
  for (let v = 1; v <= 10; v++) {
    if (payload.length <= QR_M_SPECS[v].cap) {
      spec = QR_M_SPECS[v];
      break;
    }
  }
  if (!spec) {
    throw new Error(`Payload is ${payload.length} UTF-8 bytes; Version 10-M supports up to 213 bytes.`);
  }

  // Build data bit stream: 4-bit Byte mode (0100) + 8-bit (V1-9) or 16-bit (V10) length + payload
  const bits = [];
  const pushBits = (val, count) => {
    for (let i = count - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, spec.ver >= 10 ? 16 : 8);
  for (const b of payload) pushBits(b, 8);

  const maxDataBits = spec.data * 8;
  const termLen = Math.min(4, maxDataBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(spec.data);
  let byteIdx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i + b];
    dataBytes[byteIdx++] = v;
  }
  let padToggle = 0;
  while (byteIdx < spec.data) {
    dataBytes[byteIdx++] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
  }

  // Split into RS blocks & compute ECC
  const dataBlocks = [];
  const eccBlocks = [];
  let cursor = 0;
  for (let i = 0; i < spec.g1; i++) {
    const blk = dataBytes.subarray(cursor, cursor + spec.g1Data);
    cursor += spec.g1Data;
    dataBlocks.push(blk);
    eccBlocks.push(rsComputeEcc(blk, spec.ecPer));
  }
  for (let i = 0; i < spec.g2; i++) {
    const blk = dataBytes.subarray(cursor, cursor + spec.g2Data);
    cursor += spec.g2Data;
    dataBlocks.push(blk);
    eccBlocks.push(rsComputeEcc(blk, spec.ecPer));
  }

  // Interleave data then ECC codewords
  const codewords = [];
  const maxDataLen = Math.max(spec.g1Data, spec.g2Data);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) if (i < blk.length) codewords.push(blk[i]);
  }
  for (let i = 0; i < spec.ecPer; i++) {
    for (const ecc of eccBlocks) codewords.push(ecc[i]);
  }

  // Setup base matrix & function-module mask
  const size = spec.size;
  const base = Array.from({ length: size }, () => new Uint8Array(size));
  const isFn = Array.from({ length: size }, () => new Uint8Array(size));
  const setFn = (r, c, val) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    base[r][c] = val ? 1 : 0;
    isFn[r][c] = 1;
  };

  // Finder patterns + 1-module white separator
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark =
          inOuter &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFn(r, c, dark ? 1 : 0);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    if (!isFn[6][i]) setFn(6, i, bit);
    if (!isFn[i][6]) setFn(i, 6, bit);
  }

  // Alignment patterns
  const centers = spec.align;
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < centers.length; j++) {
      const cr = centers[i];
      const cc = centers[j];
      const onTopLeft = cr <= 8 && cc <= 8;
      const onTopRight = cr <= 8 && cc >= size - 9;
      const onBottomLeft = cr >= size - 9 && cc <= 8;
      if (onTopLeft || onTopRight || onBottomLeft) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(cr + dr, cc + dc, dist === 2 || dist === 0 ? 1 : 0);
        }
      }
    }
  }

  // Reserve format info cells + fixed dark module
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      isFn[8][i] = 1;
      isFn[i][8] = 1;
    }
  }
  for (let i = size - 8; i < size; i++) isFn[8][i] = 1;
  for (let i = size - 7; i < size; i++) isFn[i][8] = 1;
  setFn(size - 8, 8, 1);

  // Version info blocks (V7+)
  if (spec.ver >= 7) {
    const vBits = qrVersionBits(spec.ver);
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFn(b, a, bit);
      setFn(a, b, bit);
    }
  }

  // Place interleaved data + ECC bits in zigzag order
  const totalBits = codewords.length * 8;
  let bitPos = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (isFn[r][c]) continue;
        let bit = 0;
        if (bitPos < totalBits) {
          bit = (codewords[bitPos >> 3] >> (7 - (bitPos & 7))) & 1;
          bitPos++;
        }
        base[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // Helper to apply format bits onto a matrix
  const writeFormat = (mat, mask) => {
    const fmt = qrFormatBits(mask);
    const tlCols = [0, 1, 2, 3, 4, 5, 7, 8];
    for (let i = 0; i < 8; i++) mat[8][tlCols[i]] = (fmt >> (14 - i)) & 1;
    const tlRows = [7, 5, 4, 3, 2, 1, 0];
    for (let i = 0; i < 7; i++) mat[tlRows[i]][8] = (fmt >> (6 - i)) & 1;
    for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fmt >> (14 - i)) & 1;
    for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = (fmt >> (7 - i)) & 1;
  };

  // Evaluate all 8 masks and choose lowest penalty
  let bestMask = 0;
  let bestScore = Infinity;
  let bestMatrix = null;
  for (let mask = 0; mask < 8; mask++) {
    const cand = base.map((row) => new Uint8Array(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFn[r][c] && qrMaskBit(mask, r, c)) cand[r][c] ^= 1;
      }
    }
    writeFormat(cand, mask);
    const score = qrPenalty(cand);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestMatrix = cand;
    }
  }

  return {
    version: spec.ver,
    size,
    byteLength: payload.length,
    mask: bestMask,
    matrix: bestMatrix,
  };
}

function qrToSvg(qr, quiet = 4) {
  const total = qr.size + quiet * 2;
  let paths = '';
  for (let r = 0; r < qr.size; r++) {
    let c = 0;
    while (c < qr.size) {
      if (qr.matrix[r][c]) {
        let end = c + 1;
        while (end < qr.size && qr.matrix[r][end]) end++;
        paths += `M${c + quiet},${r + quiet}h${end - c}v1h-${end - c}z`;
        c = end;
      } else {
        c++;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="240" height="240" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${paths}" fill="#111213"/></svg>`;
}

function qrToPngBlob(qr, targetPx = 512, quiet = 4) {
  const total = qr.size + quiet * 2;
  const scale = Math.max(4, Math.floor(targetPx / total));
  const dim = total * scale;
  const canvas = document.createElement('canvas');
  canvas.width = dim;
  canvas.height = dim;
  const ctx2d = canvas.getContext('2d');
  ctx2d.fillStyle = '#ffffff';
  ctx2d.fillRect(0, 0, dim, dim);
  ctx2d.fillStyle = '#111213';
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.matrix[r][c]) {
        ctx2d.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// ============================================================================
// Curated 256-Word Diceware-Style Wordlist (Exact 8.0 Bits / Word)
// ============================================================================
const DICEWARE_WORDS = [
  'acorn', 'alder', 'amber', 'anchor', 'anvil', 'apple', 'arbor', 'arrow',
  'aspen', 'atlas', 'badge', 'baker', 'basil', 'basin', 'beacon', 'beech',
  'berry', 'birch', 'bison', 'blade', 'blaze', 'bloom', 'board', 'bolt',
  'bough', 'brace', 'bramble', 'brass', 'bread', 'brick', 'bridge', 'brine',
  'brook', 'brush', 'cabin', 'cable', 'cairn', 'camel', 'canal', 'candle',
  'canoe', 'canyon', 'cargo', 'carve', 'cedar', 'chalk', 'chart', 'chisel',
  'cider', 'cinder', 'clamp', 'clasp', 'clay', 'clear', 'cliff', 'cloak',
  'clock', 'cloud', 'clover', 'coach', 'coast', 'cobalt', 'compass', 'copper',
  'coral', 'cord', 'cork', 'crane', 'crate', 'creek', 'crest', 'crisp',
  'crown', 'crust', 'curve', 'cypress', 'daisy', 'delta', 'depot', 'ditch',
  'dock', 'dowel', 'draft', 'drain', 'drift', 'drill', 'dune', 'eagle',
  'earth', 'ebony', 'ember', 'entry', 'fable', 'falcon', 'fennel', 'fern',
  'ferry', 'fiber', 'field', 'finch', 'fjord', 'flank', 'flare', 'flask',
  'flint', 'float', 'flock', 'flute', 'focus', 'forge', 'fossil', 'frame',
  'frost', 'fungi', 'gable', 'gauge', 'gecko', 'ginger', 'glade', 'glass',
  'gleam', 'glide', 'globe', 'gorge', 'grain', 'granite', 'gravel', 'grove',
  'guide', 'gully', 'harbor', 'hazel', 'hearth', 'heath', 'hedge', 'helm',
  'heron', 'hinge', 'hollow', 'honey', 'horn', 'hound', 'husk', 'index',
  'ingot', 'inlet', 'iron', 'island', 'ivory', 'jasper', 'jetty', 'joint',
  'juniper', 'kayak', 'keel', 'kelp', 'kernel', 'kettle', 'kiln', 'knoll',
  'knot', 'ladder', 'lagoon', 'larch', 'latch', 'lathe', 'laurel', 'ledge',
  'lemon', 'lens', 'lever', 'lichen', 'lilac', 'linen', 'lizard', 'lodge',
  'loom', 'lotus', 'lumber', 'lunar', 'lynx', 'magnet', 'mallet', 'maple',
  'marble', 'marsh', 'mason', 'mast', 'meadow', 'melon', 'mesa', 'meter',
  'mica', 'mill', 'miner', 'mint', 'mirror', 'molar', 'moose', 'mortar',
  'moss', 'mound', 'mulch', 'mural', 'nacre', 'needle', 'nickel', 'north',
  'notch', 'nutmeg', 'oakum', 'oasis', 'ochre', 'olive', 'onyx', 'orbit',
  'orchid', 'osprey', 'otter', 'outpost', 'oxide', 'oyster', 'paddle', 'pallet',
  'panel', 'paper', 'parch', 'path', 'pebble', 'pedal', 'pelican', 'pencil',
  'pepper', 'perch', 'petal', 'pewter', 'picket', 'pillar', 'pilot', 'pine',
  'piston', 'pivot', 'plait', 'plank', 'plaza', 'plumb', 'pocket', 'poplar',
  'portal', 'potter', 'pouch', 'prairie', 'prism', 'pulley', 'pumice', 'quartz',
];

function csprngInt(max) {
  if (max <= 1) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let r;
  do {
    window.crypto.getRandomValues(buf);
    r = buf[0];
  } while (r >= limit);
  return r % max;
}

// ============================================================================
// CSV Parser / Serializer & Line LCS Diff
// ============================================================================
function parseCsv(text, delimiter = ',') {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function toCsvField(val, delimiter = ',') {
  const s = val == null ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
  if (s.includes('"') || s.includes('\n') || s.includes('\r') || s.includes(delimiter)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function computeLineDiff(leftLines, rightLines, normFn) {
  const m = leftLines.length;
  const n = rightLines.length;
  const a = leftLines.map(normFn);
  const b = rightLines.map(normFn);

  // Trim shared prefix/suffix for speed
  let start = 0;
  while (start < m && start < n && a[start] === b[start]) start++;
  let endA = m - 1;
  let endB = n - 1;
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA--;
    endB--;
  }

  const out = [];
  for (let i = 0; i < start; i++) {
    out.push({ type: 'eq', oldNo: i + 1, newNo: i + 1, text: leftLines[i] });
  }

  const midA = endA - start + 1;
  const midB = endB - start + 1;
  if (midA > 0 && midB > 0 && midA * midB <= 600000) {
    const dp = new Uint32Array((midA + 1) * (midB + 1));
    const stride = midB + 1;
    for (let i = midA - 1; i >= 0; i--) {
      for (let j = midB - 1; j >= 0; j--) {
        if (a[start + i] === b[start + j]) {
          dp[i * stride + j] = dp[(i + 1) * stride + (j + 1)] + 1;
        } else {
          const d1 = dp[(i + 1) * stride + j];
          const d2 = dp[i * stride + (j + 1)];
          dp[i * stride + j] = d1 >= d2 ? d1 : d2;
        }
      }
    }
    let i = 0;
    let j = 0;
    while (i < midA && j < midB) {
      if (a[start + i] === b[start + j]) {
        out.push({ type: 'eq', oldNo: start + i + 1, newNo: start + j + 1, text: leftLines[start + i] });
        i++;
        j++;
      } else if (dp[(i + 1) * stride + j] >= dp[i * stride + (j + 1)]) {
        out.push({ type: 'del', oldNo: start + i + 1, newNo: null, text: leftLines[start + i] });
        i++;
      } else {
        out.push({ type: 'add', oldNo: null, newNo: start + j + 1, text: rightLines[start + j] });
        j++;
      }
    }
    while (i < midA) {
      out.push({ type: 'del', oldNo: start + i + 1, newNo: null, text: leftLines[start + i] });
      i++;
    }
    while (j < midB) {
      out.push({ type: 'add', oldNo: null, newNo: start + j + 1, text: rightLines[start + j] });
      j++;
    }
  } else {
    for (let i = start; i <= endA; i++) {
      out.push({ type: 'del', oldNo: i + 1, newNo: null, text: leftLines[i] });
    }
    for (let j = start; j <= endB; j++) {
      out.push({ type: 'add', oldNo: null, newNo: j + 1, text: rightLines[j] });
    }
  }

  for (let i = endA + 1, j = endB + 1; i < m; i++, j++) {
    out.push({ type: 'eq', oldNo: i + 1, newNo: j + 1, text: leftLines[i] });
  }
  return out;
}

// ============================================================================
// Main View Entrypoint
// ============================================================================
export async function renderPcTools(ctx) {
  let activeTab = ctx.param?.tab || 'pdf';
  if (ctx.loadVendor) {
    ctx.main.innerHTML = `<div class="loading-state" style="padding:32px">Loading local PC tools...</div>`;
    await Promise.all([
      ctx.loadVendor('pdf-lib').catch(() => {}),
      ctx.loadVendor('fflate').catch(() => {}),
    ]);
  }
  const cleanups = [];
  const registerCleanup = (fn) => cleanups.push(fn);
  const runSubCleanups = () => {
    while (cleanups.length) {
      try {
        cleanups.pop()();
      } catch {
        // ignore
      }
    }
  };
  ctx.onCleanup(runSubCleanups);

  const TABS = [
    { id: 'pdf', label: 'PDF Toolkit', icon: ICONS.pdf },
    { id: 'images', label: 'Image Studio', icon: ICONS.image },
    { id: 'zip', label: 'ZIP & Checksums', icon: ICONS.archive },
    { id: 'qr', label: 'QR & Passwords', icon: ICONS.qr },
    { id: 'text', label: 'Text & Data Lab', icon: ICONS.code },
    { id: 'diag', label: 'PC Diagnostics', icon: ICONS.cpu },
  ];

  if (!TABS.some((t) => t.id === activeTab)) activeTab = 'pdf';

  function render() {
    runSubCleanups();
    ctx.main.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">PC Tools</h1>
        <button class="btn" id="btnOpenMediaStudio">
          ${ICONS.film}
          <span>Video &amp; Media</span>
        </button>
      </div>

      <div class="pill-row" role="tablist" aria-label="PC Tools sections">
        ${TABS.map(
          (t) => `
          <button class="pill ${activeTab === t.id ? 'active' : ''}" role="tab" aria-selected="${activeTab === t.id}" data-pctab="${t.id}" style="display:inline-flex;align-items:center;gap:6px">
            ${t.icon}
            <span>${t.label}</span>
          </button>`
        ).join('')}
      </div>

      <div id="pcToolsPane"></div>
    `;

    document.getElementById('btnOpenMediaStudio').addEventListener('click', () => {
      ctx.navigate('media-studio');
    });

    ctx.main.querySelectorAll('[data-pctab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.pctab === activeTab) return;
        activeTab = btn.dataset.pctab;
        ctx.replaceUrlState?.('pc-tools', { tab: activeTab });
        render();
      });
    });

    const pane = document.getElementById('pcToolsPane');
    if (activeTab === 'pdf') renderPdfTab(pane, ctx, registerCleanup);
    else if (activeTab === 'images') renderImageTab(pane, ctx, registerCleanup);
    else if (activeTab === 'zip') renderZipChecksumTab(pane, ctx);
    else if (activeTab === 'qr') renderQrPasswordTab(pane, ctx);
    else if (activeTab === 'text') renderTextLabTab(pane, ctx, registerCleanup);
    else if (activeTab === 'diag') renderDiagnosticsTab(pane, ctx);
  }

  render();
}

// ============================================================================
// TAB 1: PDF Toolkit (window.PDFLib)
// ============================================================================
function parsePageRange(input, maxPages) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('Enter at least one page number or range (e.g. 1-3, 5).');
  const indices = [];
  for (const token of raw.split(',')) {
    const part = token.trim();
    if (!part) continue;
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      if (a < 1 || b < 1 || a > maxPages || b > maxPages) {
        throw new Error(`Range "${part}" is out of bounds (1–${maxPages}).`);
      }
      const step = a <= b ? 1 : -1;
      for (let p = a; step > 0 ? p <= b : p >= b; p += step) indices.push(p - 1);
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > maxPages) throw new Error(`Page ${p} is out of bounds (1–${maxPages}).`);
      indices.push(p - 1);
    } else {
      throw new Error(`Invalid range syntax: "${part}". Use numbers like 1-3, 5, 7-9.`);
    }
  }
  if (!indices.length) throw new Error('No pages selected.');
  return indices;
}

function renderPdfTab(pane, ctx, registerCleanup) {
  const PDFLib = window.PDFLib;
  if (!PDFLib) {
    pane.innerHTML = `
      <div class="callout-warn">
        <div class="flex-row" style="gap:8px;margin-bottom:4px">
          ${ICONS.alert}
          <strong>PDF library unavailable locally</strong>
        </div>
        <div class="muted" style="font-size:13px">
          <code>window.PDFLib</code> was not detected. Verify that <code>public/vendor/pdf-lib.min.js</code> exists and is loaded by <code>public/index.html</code>, then reload the page. All other PC Tools tabs remain fully operational.
        </div>
      </div>
    `;
    return;
  }

  let mode = 'merge';
  const mergeFiles = []; // { id, name, size, bytes, pages }
  let splitFile = null; // { name, size, bytes, pages }
  let scrubFile = null; // { name, size, bytes, pages, meta }
  const imgFiles = []; // { id, name, size, file, url, width, height }

  registerCleanup(() => {
    for (const item of imgFiles) URL.revokeObjectURL(item.url);
  });

  function draw() {
    pane.innerHTML = `
      <div class="flex-between mb-2">
        <div class="segmented-control" role="tablist">
          <button class="${mode === 'merge' ? 'active' : ''}" data-pdfmode="merge">Merge PDFs</button>
          <button class="${mode === 'split' ? 'active' : ''}" data-pdfmode="split">Split / Extract</button>
          <button class="${mode === 'scrub' ? 'active' : ''}" data-pdfmode="scrub">Rotate &amp; Scrub</button>
          <button class="${mode === 'img2pdf' ? 'active' : ''}" data-pdfmode="img2pdf">Images &rarr; PDF</button>
        </div>
        <span class="muted" style="font-size:12px">Processed strictly in local browser memory</span>
      </div>
      <div id="pdfSubPane"></div>
    `;

    pane.querySelectorAll('[data-pdfmode]').forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.dataset.pdfmode;
        draw();
      });
    });

    const sub = document.getElementById('pdfSubPane');
    if (mode === 'merge') drawMerge(sub);
    else if (mode === 'split') drawSplit(sub);
    else if (mode === 'scrub') drawScrub(sub);
    else drawImg2Pdf(sub);
  }

  function drawMerge(sub) {
    const totalPages = mergeFiles.reduce((s, f) => s + (f.pages || 0), 0);
    const totalSize = mergeFiles.reduce((s, f) => s + f.size, 0);
    sub.innerHTML = `
      <div class="card">
        <div class="dropzone" id="pdfMergeZone" tabindex="0" role="button">
          ${ICONS.upload}
          <div style="margin-top:6px;font-weight:550;color:var(--text)">Drop PDF files here or click to select</div>
          <div style="font-size:12px;margin-top:2px">Add multiple .pdf files, reorder them below, and merge into a single document.</div>
          <input type="file" id="pdfMergeInput" accept="application/pdf,.pdf" multiple class="hidden" />
        </div>

        ${
          mergeFiles.length
            ? `
          <div class="mt-2">
            <table class="data-table">
              <thead><tr><th style="width:44px">#</th><th>File</th><th>Pages</th><th>Size</th><th style="text-align:right">Order</th></tr></thead>
              <tbody>
                ${mergeFiles
                  .map(
                    (f, idx) => `
                  <tr>
                    <td class="mono muted">${idx + 1}</td>
                    <td><strong>${ctx.escapeHtml(f.name)}</strong></td>
                    <td class="mono">${f.pages}</td>
                    <td class="mono muted">${fmtBytes(f.size)}</td>
                    <td style="text-align:right">
                      <div class="flex-row" style="justify-content:flex-end;gap:4px">
                        <button class="btn btn-sm" data-mup="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move up">${ICONS.up}</button>
                        <button class="btn btn-sm" data-mdown="${idx}" ${idx === mergeFiles.length - 1 ? 'disabled' : ''} title="Move down">${ICONS.down}</button>
                        <button class="btn btn-sm btn-danger" data-mrem="${idx}" title="Remove">${ICONS.x}</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <div class="flex-between mt-2" style="padding-top:12px;border-top:1px solid var(--border)">
            <div class="mono muted" style="font-size:12.5px">${mergeFiles.length} files &middot; ${totalPages} pages &middot; ${fmtBytes(totalSize)}</div>
            <div class="flex-row">
              <input type="text" id="pdfMergeOutName" class="input" value="merged.pdf" style="width:190px" aria-label="Output filename" />
              <button class="btn btn-sm" id="btnClearMerge">Clear</button>
              <button class="btn btn-primary" id="btnRunMerge">${ICONS.download}<span>Merge PDFs</span></button>
            </div>
          </div>`
            : `<p class="muted mt-2" style="font-size:13px;margin-bottom:0">No PDF files queued yet.</p>`
        }
      </div>
    `;

    bindDropzone(document.getElementById('pdfMergeZone'), document.getElementById('pdfMergeInput'), async (files) => {
      let added = 0;
      for (const file of files) {
        if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') continue;
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
          mergeFiles.push({
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            size: file.size,
            bytes,
            pages: doc.getPageCount(),
          });
          added++;
        } catch (err) {
          ctx.toast(`Could not read ${file.name}: ${err.message}`);
        }
      }
      if (added) drawMerge(sub);
    });

    sub.querySelectorAll('[data-mup]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.mup);
        if (i > 0) [mergeFiles[i - 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i - 1]];
        drawMerge(sub);
      })
    );
    sub.querySelectorAll('[data-mdown]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.mdown);
        if (i < mergeFiles.length - 1) [mergeFiles[i + 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i + 1]];
        drawMerge(sub);
      })
    );
    sub.querySelectorAll('[data-mrem]').forEach((b) =>
      b.addEventListener('click', () => {
        mergeFiles.splice(Number(b.dataset.mrem), 1);
        drawMerge(sub);
      })
    );

    document.getElementById('btnClearMerge')?.addEventListener('click', () => {
      mergeFiles.length = 0;
      drawMerge(sub);
    });

    document.getElementById('btnRunMerge')?.addEventListener('click', async () => {
      if (mergeFiles.length < 1) return;
      const btn = document.getElementById('btnRunMerge');
      btn.disabled = true;
      try {
        const merged = await PDFLib.PDFDocument.create();
        for (const item of mergeFiles) {
          const src = await PDFLib.PDFDocument.load(item.bytes, { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        const outBytes = await merged.save();
        let name = (document.getElementById('pdfMergeOutName').value || 'merged.pdf').trim();
        if (!name.toLowerCase().endsWith('.pdf')) name += '.pdf';
        downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), name);
        ctx.toast(`Merged ${mergeFiles.length} PDFs (${merged.getPageCount()} pages)`);
      } catch (err) {
        ctx.toast(`Merge failed: ${err.message}`);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function drawSplit(sub) {
    sub.innerHTML = `
      <div class="card">
        <div class="dropzone" id="pdfSplitZone" tabindex="0" role="button">
          ${ICONS.upload}
          <div style="margin-top:6px;font-weight:550;color:var(--text)">${splitFile ? ctx.escapeHtml(splitFile.name) : 'Drop a PDF file or click to select'}</div>
          <div style="font-size:12px;margin-top:2px">${splitFile ? `${splitFile.pages} pages · ${fmtBytes(splitFile.size)} (click or drop to replace)` : 'Inspect page count and extract specific pages or ranges.'}</div>
          <input type="file" id="pdfSplitInput" accept="application/pdf,.pdf" class="hidden" />
        </div>

        ${
          splitFile
            ? `
          <div class="mt-2">
            <label style="display:block;font-size:13px;font-weight:550">Page Range (1 to ${splitFile.pages})
              <input type="text" id="pdfSplitRange" class="input mono mt-1" value="1-${Math.min(3, splitFile.pages)}" placeholder="e.g. 1-3, 5, 7-9" />
            </label>
            <div class="flex-row mt-1">
              <button class="btn btn-sm" data-preset="first">First half</button>
              <button class="btn btn-sm" data-preset="second">Second half</button>
              <button class="btn btn-sm" data-preset="odd">Odd pages</button>
              <button class="btn btn-sm" data-preset="even">Even pages</button>
              <button class="btn btn-sm" data-preset="reverse">Reverse all</button>
            </div>
            <div id="pdfSplitPreview" class="mono muted mt-2" style="font-size:12.5px"></div>
            <div class="flex-row mt-2">
              <button class="btn btn-primary" id="btnExtractPages">${ICONS.download}<span>Extract Pages</span></button>
            </div>
          </div>`
            : ''
        }
      </div>
    `;

    bindDropzone(document.getElementById('pdfSplitZone'), document.getElementById('pdfSplitInput'), async (files) => {
      const file = files[0];
      if (!file) return;
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
        splitFile = { name: file.name, size: file.size, bytes, pages: doc.getPageCount() };
        drawSplit(sub);
      } catch (err) {
        ctx.toast(`Failed to open PDF: ${err.message}`);
      }
    });

    if (!splitFile) return;
    const rangeInput = document.getElementById('pdfSplitRange');
    const previewEl = document.getElementById('pdfSplitPreview');

    const updatePreview = () => {
      try {
        const idxs = parsePageRange(rangeInput.value, splitFile.pages);
        const shown = idxs.slice(0, 24).map((i) => i + 1).join(', ');
        previewEl.style.color = '';
        previewEl.textContent = `${idxs.length} page${idxs.length === 1 ? '' : 's'} selected: ${shown}${idxs.length > 24 ? ', ...' : ''}`;
      } catch (err) {
        previewEl.style.color = 'var(--danger)';
        previewEl.textContent = err.message;
      }
    };
    rangeInput.addEventListener('input', updatePreview);
    updatePreview();

    sub.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = splitFile.pages;
        const mid = Math.ceil(n / 2);
        const kind = btn.dataset.preset;
        if (kind === 'first') rangeInput.value = `1-${mid}`;
        else if (kind === 'second') rangeInput.value = `${Math.min(n, mid + 1)}-${n}`;
        else if (kind === 'odd') rangeInput.value = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x % 2 === 1).join(', ');
        else if (kind === 'even') rangeInput.value = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x % 2 === 0).join(', ') || '1';
        else if (kind === 'reverse') rangeInput.value = `${n}-1`;
        updatePreview();
      });
    });

    document.getElementById('btnExtractPages').addEventListener('click', async () => {
      try {
        const idxs = parsePageRange(rangeInput.value, splitFile.pages);
        const src = await PDFLib.PDFDocument.load(splitFile.bytes, { ignoreEncryption: true });
        const out = await PDFLib.PDFDocument.create();
        const copied = await out.copyPages(src, idxs);
        copied.forEach((p) => out.addPage(p));
        const outBytes = await out.save();
        downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), `${stripExt(splitFile.name)}-extracted.pdf`);
        ctx.toast(`Extracted ${idxs.length} page${idxs.length === 1 ? '' : 's'}`);
      } catch (err) {
        ctx.toast(err.message);
      }
    });
  }

  function drawScrub(sub) {
    sub.innerHTML = `
      <div class="card">
        <div class="dropzone" id="pdfScrubZone" tabindex="0" role="button">
          ${ICONS.upload}
          <div style="margin-top:6px;font-weight:550;color:var(--text)">${scrubFile ? ctx.escapeHtml(scrubFile.name) : 'Drop a PDF file or click to select'}</div>
          <div style="font-size:12px;margin-top:2px">${scrubFile ? `${scrubFile.pages} pages · ${fmtBytes(scrubFile.size)}` : 'Rotate pages and/or remove Author, Title, Creator, and Producer metadata.'}</div>
          <input type="file" id="pdfScrubInput" accept="application/pdf,.pdf" class="hidden" />
        </div>

        ${
          scrubFile
            ? `
          <div class="grid-2 mt-2">
            <div>
              <div class="stat-label mb-2">Current Document Metadata</div>
              <table class="data-table">
                <tbody>
                  <tr><td class="muted">Title</td><td class="mono">${ctx.escapeHtml(scrubFile.meta.title || '—')}</td></tr>
                  <tr><td class="muted">Author</td><td class="mono">${ctx.escapeHtml(scrubFile.meta.author || '—')}</td></tr>
                  <tr><td class="muted">Subject</td><td class="mono">${ctx.escapeHtml(scrubFile.meta.subject || '—')}</td></tr>
                  <tr><td class="muted">Creator</td><td class="mono">${ctx.escapeHtml(scrubFile.meta.creator || '—')}</td></tr>
                  <tr><td class="muted">Producer</td><td class="mono">${ctx.escapeHtml(scrubFile.meta.producer || '—')}</td></tr>
                </tbody>
              </table>
            </div>
            <div style="display:flex;flex-direction:column;gap:12px">
              <label style="font-size:13px;font-weight:550">Rotate Pages
                <select id="pdfRotAngle" class="select mt-1">
                  <option value="0">No rotation (0°)</option>
                  <option value="90">90° clockwise</option>
                  <option value="180">180°</option>
                  <option value="270">270° clockwise (90° CCW)</option>
                </select>
              </label>
              <label style="font-size:13px;font-weight:550">Pages to Rotate (leave blank for all)
                <input type="text" id="pdfRotRange" class="input mono mt-1" placeholder="All pages (1-${scrubFile.pages})" />
              </label>
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
                <input type="checkbox" id="pdfStripMeta" checked />
                <span>Strip Author, Title, Subject, Keywords, Creator &amp; Producer metadata</span>
              </label>
              <div class="mt-1">
                <button class="btn btn-primary" id="btnApplyScrub">${ICONS.download}<span>Apply &amp; Download PDF</span></button>
              </div>
            </div>
          </div>`
            : ''
        }
      </div>
    `;

    bindDropzone(document.getElementById('pdfScrubZone'), document.getElementById('pdfScrubInput'), async (files) => {
      const file = files[0];
      if (!file) return;
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
        scrubFile = {
          name: file.name,
          size: file.size,
          bytes,
          pages: doc.getPageCount(),
          meta: {
            title: doc.getTitle() || '',
            author: doc.getAuthor() || '',
            subject: doc.getSubject() || '',
            creator: doc.getCreator() || '',
            producer: doc.getProducer() || '',
          },
        };
        drawScrub(sub);
      } catch (err) {
        ctx.toast(`Could not load PDF: ${err.message}`);
      }
    });

    document.getElementById('btnApplyScrub')?.addEventListener('click', async () => {
      try {
        const doc = await PDFLib.PDFDocument.load(scrubFile.bytes, { ignoreEncryption: true });
        const angle = Number(document.getElementById('pdfRotAngle').value || 0);
        const strip = document.getElementById('pdfStripMeta').checked;
        const rangeStr = document.getElementById('pdfRotRange').value.trim();

        if (angle !== 0) {
          const pages = doc.getPages();
          const targets = rangeStr ? parsePageRange(rangeStr, pages.length) : pages.map((_, i) => i);
          for (const idx of targets) {
            const p = pages[idx];
            const cur = p.getRotation().angle || 0;
            p.setRotation(PDFLib.degrees((cur + angle) % 360));
          }
        }
        if (strip) {
          doc.setTitle('');
          doc.setAuthor('');
          doc.setSubject('');
          doc.setKeywords([]);
          doc.setCreator('');
          doc.setProducer('');
          doc.setCreationDate(new Date(0));
          doc.setModificationDate(new Date(0));
        }
        const outBytes = await doc.save();
        downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), `${stripExt(scrubFile.name)}-cleaned.pdf`);
        ctx.toast('Processed PDF downloaded');
      } catch (err) {
        ctx.toast(`Operation failed: ${err.message}`);
      }
    });
  }

  function drawImg2Pdf(sub) {
    sub.innerHTML = `
      <div class="card">
        <div class="dropzone" id="pdfImgZone" tabindex="0" role="button">
          ${ICONS.upload}
          <div style="margin-top:6px;font-weight:550;color:var(--text)">Drop PNG, JPEG, or WebP images here</div>
          <div style="font-size:12px;margin-top:2px">Each image becomes a crisp page in the compiled PDF.</div>
          <input type="file" id="pdfImgInput" accept="image/png,image/jpeg,image/webp" multiple class="hidden" />
        </div>

        ${
          imgFiles.length
            ? `
          <div class="flex-row mt-2" style="gap:12px">
            <label style="font-size:12.5px">Page Size
              <select id="i2pPageSize" class="select mt-1" style="width:170px">
                <option value="fit">Fit to Image</option>
                <option value="a4">A4 (595 × 842 pt)</option>
                <option value="letter">US Letter (612 × 792 pt)</option>
              </select>
            </label>
            <label style="font-size:12.5px">Margin (pt)
              <input type="number" id="i2pMargin" class="input mono mt-1" value="24" min="0" max="120" style="width:100px" />
            </label>
            <label style="font-size:12.5px">Output Filename
              <input type="text" id="i2pFilename" class="input mt-1" value="images.pdf" style="width:180px" />
            </label>
          </div>
          <table class="data-table mt-2">
            <thead><tr><th style="width:54px">Preview</th><th>File</th><th>Dimensions</th><th>Size</th><th style="text-align:right">Order</th></tr></thead>
            <tbody>
              ${imgFiles
                .map(
                  (it, idx) => `
                <tr>
                  <td><img src="${it.url}" alt="" style="width:38px;height:38px;object-fit:cover;border-radius:4px;border:1px solid var(--border);display:block" /></td>
                  <td><strong>${ctx.escapeHtml(it.name)}</strong></td>
                  <td class="mono muted">${it.width} × ${it.height}</td>
                  <td class="mono muted">${fmtBytes(it.size)}</td>
                  <td style="text-align:right">
                    <div class="flex-row" style="justify-content:flex-end;gap:4px">
                      <button class="btn btn-sm" data-iup="${idx}" ${idx === 0 ? 'disabled' : ''}>${ICONS.up}</button>
                      <button class="btn btn-sm" data-idown="${idx}" ${idx === imgFiles.length - 1 ? 'disabled' : ''}>${ICONS.down}</button>
                      <button class="btn btn-sm btn-danger" data-irem="${idx}">${ICONS.x}</button>
                    </div>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
          <div class="flex-between mt-2" style="padding-top:12px;border-top:1px solid var(--border)">
            <span class="mono muted" style="font-size:12.5px">${imgFiles.length} image${imgFiles.length === 1 ? '' : 's'}</span>
            <div class="flex-row">
              <button class="btn btn-sm" id="btnClearI2p">Clear</button>
              <button class="btn btn-primary" id="btnBuildI2p">${ICONS.download}<span>Compile PDF</span></button>
            </div>
          </div>`
            : ''
        }
      </div>
    `;

    bindDropzone(document.getElementById('pdfImgZone'), document.getElementById('pdfImgInput'), async (files) => {
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const url = URL.createObjectURL(file);
        try {
          const img = await loadImage(url);
          imgFiles.push({
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            size: file.size,
            file,
            url,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        } catch {
          URL.revokeObjectURL(url);
        }
      }
      drawImg2Pdf(sub);
    });

    sub.querySelectorAll('[data-iup]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.iup);
        if (i > 0) [imgFiles[i - 1], imgFiles[i]] = [imgFiles[i], imgFiles[i - 1]];
        drawImg2Pdf(sub);
      })
    );
    sub.querySelectorAll('[data-idown]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.idown);
        if (i < imgFiles.length - 1) [imgFiles[i + 1], imgFiles[i]] = [imgFiles[i], imgFiles[i + 1]];
        drawImg2Pdf(sub);
      })
    );
    sub.querySelectorAll('[data-irem]').forEach((b) =>
      b.addEventListener('click', () => {
        const [removed] = imgFiles.splice(Number(b.dataset.irem), 1);
        if (removed) URL.revokeObjectURL(removed.url);
        drawImg2Pdf(sub);
      })
    );
    document.getElementById('btnClearI2p')?.addEventListener('click', () => {
      while (imgFiles.length) URL.revokeObjectURL(imgFiles.pop().url);
      drawImg2Pdf(sub);
    });

    document.getElementById('btnBuildI2p')?.addEventListener('click', async () => {
      const btn = document.getElementById('btnBuildI2p');
      btn.disabled = true;
      try {
        const doc = await PDFLib.PDFDocument.create();
        const pageSize = document.getElementById('i2pPageSize').value;
        const margin = Math.max(0, Number(document.getElementById('i2pMargin').value || 0));

        for (const item of imgFiles) {
          let embedded;
          if (item.file.type === 'image/png') {
            embedded = await doc.embedPng(await item.file.arrayBuffer());
          } else if (item.file.type === 'image/jpeg') {
            embedded = await doc.embedJpg(await item.file.arrayBuffer());
          } else {
            // Convert WebP or other formats to PNG via Canvas
            const img = await loadImage(item.url);
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            c.getContext('2d').drawImage(img, 0, 0);
            const pngBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
            embedded = await doc.embedPng(await pngBlob.arrayBuffer());
          }

          let pw;
          let ph;
          if (pageSize === 'a4') {
            pw = 595.28;
            ph = 841.89;
          } else if (pageSize === 'letter') {
            pw = 612;
            ph = 792;
          } else {
            pw = embedded.width + margin * 2;
            ph = embedded.height + margin * 2;
          }

          const page = doc.addPage([pw, ph]);
          const availW = Math.max(10, pw - margin * 2);
          const availH = Math.max(10, ph - margin * 2);
          const scale = Math.min(availW / embedded.width, availH / embedded.height, 1);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawImage(embedded, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }

        const outBytes = await doc.save();
        let name = (document.getElementById('i2pFilename').value || 'images.pdf').trim();
        if (!name.toLowerCase().endsWith('.pdf')) name += '.pdf';
        downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), name);
        ctx.toast(`Created PDF with ${imgFiles.length} page${imgFiles.length === 1 ? '' : 's'}`);
      } catch (err) {
        ctx.toast(`PDF compile failed: ${err.message}`);
      } finally {
        btn.disabled = false;
      }
    });
  }

  draw();
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid image'));
    img.src = url;
  });
}

// ============================================================================
// TAB 2: Image Studio (100% Browser Canvas + Blob)
// ============================================================================
function renderImageTab(pane, ctx, registerCleanup) {
  const items = []; // { id, file, name, origSize, origW, origH, srcUrl, outBlob, outUrl, outName, outW, outH }
  const settings = {
    format: 'image/webp',
    quality: 0.82,
    maxW: '',
    maxH: '',
    stripExif: true,
  };

  registerCleanup(() => {
    for (const it of items) {
      if (it.srcUrl) URL.revokeObjectURL(it.srcUrl);
      if (it.outUrl) URL.revokeObjectURL(it.outUrl);
    }
  });

  const extFor = (mime) => (mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp');

  async function processOne(it) {
    const img = await loadImage(it.srcUrl);
    it.origW = img.naturalWidth;
    it.origH = img.naturalHeight;
    const maxW = Number(settings.maxW) > 0 ? Number(settings.maxW) : Infinity;
    const maxH = Number(settings.maxH) > 0 ? Number(settings.maxH) : Infinity;
    const scale = Math.min(1, maxW / it.origW, maxH / it.origH);
    const outW = Math.max(1, Math.round(it.origW * scale));
    const outH = Math.max(1, Math.round(it.origH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const c2d = canvas.getContext('2d');
    if (settings.format === 'image/jpeg') {
      c2d.fillStyle = '#ffffff';
      c2d.fillRect(0, 0, outW, outH);
    }
    c2d.imageSmoothingEnabled = true;
    c2d.imageSmoothingQuality = 'high';
    c2d.drawImage(img, 0, 0, outW, outH);

    // Canvas re-encoding inherently strips EXIF/GPS/IPTC metadata
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, settings.format, settings.format === 'image/png' ? undefined : settings.quality)
    );
    if (it.outUrl) URL.revokeObjectURL(it.outUrl);
    it.outBlob = blob;
    it.outUrl = URL.createObjectURL(blob);
    it.outW = outW;
    it.outH = outH;
    it.outName = `${stripExt(it.name)}.${extFor(settings.format)}`;
  }

  async function reprocessAll() {
    for (const it of items) {
      try {
        await processOne(it);
      } catch {
        // skip corrupted image
      }
    }
    drawResults();
  }

  pane.innerHTML = `
    <div class="card mb-2">
      <div class="dropzone" id="imgDropZone" tabindex="0" role="button">
        ${ICONS.upload}
        <div style="margin-top:6px;font-weight:550;color:var(--text)">Drop PNG, JPEG, or WebP images here</div>
        <div style="font-size:12px;margin-top:2px">Batch convert, resize, compress, and scrub EXIF / GPS metadata locally via HTML5 Canvas.</div>
        <input type="file" id="imgFileInput" accept="image/png,image/jpeg,image/webp,image/*" multiple class="hidden" />
      </div>

      <div class="grid-3 mt-2" style="align-items:end">
        <label style="font-size:12.5px;font-weight:550">Output Format
          <select id="imgFmt" class="select mt-1">
            <option value="image/webp" selected>WebP (Recommended)</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG (Lossless)</option>
          </select>
        </label>
        <label style="font-size:12.5px;font-weight:550">
          <span class="flex-between"><span>Quality</span><span class="mono" id="imgQualVal">0.82</span></span>
          <input type="range" id="imgQual" min="0.1" max="1" step="0.02" value="0.82" style="width:100%;margin-top:10px" />
        </label>
        <div class="flex-row" style="gap:8px;flex-wrap:nowrap">
          <label style="flex:1;font-size:12.5px;font-weight:550">Max Width
            <input type="number" id="imgMaxW" class="input mono mt-1" placeholder="Original" min="16" />
          </label>
          <label style="flex:1;font-size:12.5px;font-weight:550">Max Height
            <input type="number" id="imgMaxH" class="input mono mt-1" placeholder="Original" min="16" />
          </label>
        </div>
      </div>

      <div class="flex-between mt-2" style="padding-top:12px;border-top:1px solid var(--border)">
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
          <input type="checkbox" id="imgStripExif" checked />
          <span>Strip EXIF / GPS metadata</span>
          <span class="muted" style="font-size:12px">(Canvas re-encoding removes all camera &amp; location tags)</span>
        </label>
        <button class="btn btn-sm" id="btnReprocessImgs">Apply Settings</button>
      </div>
    </div>

    <div id="imgResultsPane"></div>
  `;

  let debounceTimer = null;
  const scheduleReprocess = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (items.length) reprocessAll();
    }, 180);
  };

  document.getElementById('imgFmt').addEventListener('change', (e) => {
    settings.format = e.target.value;
    document.getElementById('imgQual').disabled = settings.format === 'image/png';
    scheduleReprocess();
  });
  document.getElementById('imgQual').addEventListener('input', (e) => {
    settings.quality = Number(e.target.value);
    document.getElementById('imgQualVal').textContent = settings.quality.toFixed(2);
    scheduleReprocess();
  });
  document.getElementById('imgMaxW').addEventListener('input', (e) => {
    settings.maxW = e.target.value;
    scheduleReprocess();
  });
  document.getElementById('imgMaxH').addEventListener('input', (e) => {
    settings.maxH = e.target.value;
    scheduleReprocess();
  });
  document.getElementById('imgStripExif').addEventListener('change', (e) => {
    settings.stripExif = e.target.checked;
  });
  document.getElementById('btnReprocessImgs').addEventListener('click', () => {
    if (items.length) reprocessAll();
  });

  bindDropzone(document.getElementById('imgDropZone'), document.getElementById('imgFileInput'), async (files) => {
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const it = {
        id: `${Date.now()}-${Math.random()}`,
        file,
        name: file.name,
        origSize: file.size,
        origW: 0,
        origH: 0,
        srcUrl: URL.createObjectURL(file),
        outBlob: null,
        outUrl: null,
        outName: file.name,
        outW: 0,
        outH: 0,
      };
      try {
        await processOne(it);
        items.push(it);
      } catch {
        URL.revokeObjectURL(it.srcUrl);
        ctx.toast(`Could not decode ${file.name}`);
      }
    }
    drawResults();
  });

  function drawResults() {
    const out = document.getElementById('imgResultsPane');
    if (!items.length) {
      out.innerHTML = '';
      return;
    }
    const origTotal = items.reduce((s, x) => s + x.origSize, 0);
    const newTotal = items.reduce((s, x) => s + (x.outBlob?.size || 0), 0);
    const savedPct = origTotal > 0 ? ((origTotal - newTotal) / origTotal) * 100 : 0;
    const hasZip = Boolean(window.fflate?.zipSync);

    out.innerHTML = `
      <div class="card">
        <div class="flex-between mb-2">
          <div class="flex-row" style="gap:10px">
            <strong>${items.length} image${items.length === 1 ? '' : 's'}</strong>
            <span class="mono muted" style="font-size:12.5px">${fmtBytes(origTotal)} &rarr; ${fmtBytes(newTotal)}</span>
            <span class="badge ${savedPct >= 0 ? 'badge-low' : 'badge-high'}">${savedPct >= 0 ? `-${savedPct.toFixed(1)}% saved` : `+${Math.abs(savedPct).toFixed(1)}% larger`}</span>
          </div>
          <div class="flex-row">
            <button class="btn btn-sm" id="btnClearImgs">Clear All</button>
            <button class="btn btn-primary btn-sm" id="btnZipImgs" ${hasZip ? '' : 'disabled title="Requires public/vendor/fflate.js"'}>
              ${ICONS.download}
              <span>Download All as ZIP</span>
            </button>
          </div>
        </div>
        ${!hasZip ? `<div class="muted mb-2" style="font-size:12px">Note: Load <code>public/vendor/fflate.js</code> to enable batch ZIP downloads. Individual downloads work without it.</div>` : ''}
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:54px">Preview</th>
              <th>Output File</th>
              <th>Dimensions</th>
              <th>Before &rarr; After</th>
              <th>Delta</th>
              <th style="text-align:right">Action</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map((it, idx) => {
                const sz = it.outBlob?.size || 0;
                const pct = it.origSize > 0 ? ((it.origSize - sz) / it.origSize) * 100 : 0;
                return `
                <tr>
                  <td><img src="${it.outUrl || it.srcUrl}" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:4px;border:1px solid var(--border);display:block" /></td>
                  <td>
                    <strong>${ctx.escapeHtml(it.outName)}</strong>
                    <div class="muted" style="font-size:11.5px">from ${ctx.escapeHtml(it.name)}</div>
                  </td>
                  <td class="mono muted" style="font-size:12.5px">${it.origW}×${it.origH} &rarr; ${it.outW}×${it.outH}</td>
                  <td class="mono" style="font-size:12.5px">${fmtBytes(it.origSize)} &rarr; ${fmtBytes(sz)}</td>
                  <td><span class="badge ${pct >= 0 ? 'badge-low' : 'badge-high'}">${pct >= 0 ? `-${pct.toFixed(0)}%` : `+${Math.abs(pct).toFixed(0)}%`}</span></td>
                  <td style="text-align:right">
                    <div class="flex-row" style="justify-content:flex-end;gap:4px">
                      <button class="btn btn-sm" data-imgdl="${idx}">${ICONS.download}<span>Save</span></button>
                      <button class="btn btn-sm btn-danger" data-imgrm="${idx}" title="Remove">${ICONS.x}</button>
                    </div>
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    out.querySelectorAll('[data-imgdl]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = items[Number(b.dataset.imgdl)];
        if (it?.outBlob) downloadBlob(it.outBlob, it.outName);
      })
    );
    out.querySelectorAll('[data-imgrm]').forEach((b) =>
      b.addEventListener('click', () => {
        const [rm] = items.splice(Number(b.dataset.imgrm), 1);
        if (rm?.srcUrl) URL.revokeObjectURL(rm.srcUrl);
        if (rm?.outUrl) URL.revokeObjectURL(rm.outUrl);
        drawResults();
      })
    );
    document.getElementById('btnClearImgs')?.addEventListener('click', () => {
      while (items.length) {
        const rm = items.pop();
        if (rm.srcUrl) URL.revokeObjectURL(rm.srcUrl);
        if (rm.outUrl) URL.revokeObjectURL(rm.outUrl);
      }
      drawResults();
    });
    document.getElementById('btnZipImgs')?.addEventListener('click', async () => {
      if (!window.fflate?.zipSync) return;
      const entries = {};
      const seen = new Map();
      for (const it of items) {
        if (!it.outBlob) continue;
        let name = it.outName;
        if (seen.has(name)) {
          const n = seen.get(name) + 1;
          seen.set(name, n);
          const dot = name.lastIndexOf('.');
          name = dot > 0 ? `${name.slice(0, dot)}-${n}${name.slice(dot)}` : `${name}-${n}`;
        } else {
          seen.set(name, 1);
        }
        entries[name] = new Uint8Array(await it.outBlob.arrayBuffer());
      }
      const zipped = window.fflate.zipSync(entries, { level: 0 });
      downloadBlob(new Blob([zipped], { type: 'application/zip' }), 'converted-images.zip');
      ctx.toast(`Bundled ${Object.keys(entries).length} images into ZIP`);
    });
  }
}

// ============================================================================
// TAB 3: ZIP & Checksums (window.fflate + crypto.subtle + pure-JS MD5)
// ============================================================================
function renderZipChecksumTab(pane, ctx) {
  let hashState = null; // { name, size, digests: { sha256, sha512, sha1, md5 } }
  const zipBundle = []; // { name, size, bytes }
  let inspectedZip = null; // { name, size, entries: [{ path, bytes, isDir }] }

  pane.innerHTML = `
    <div class="card mb-2">
      <div class="flex-between mb-2">
        <div>
          <h3 style="margin:0;font-size:15px;font-weight:600">File Checksum Verifier</h3>
          <div class="muted" style="font-size:12.5px">Compute SHA-256, SHA-512, SHA-1, and MD5 locally and verify against an expected digest.</div>
        </div>
        <div id="hashMatchBadge"></div>
      </div>

      <div class="dropzone" id="hashDropZone" tabindex="0" role="button">
        ${ICONS.upload}
        <div style="margin-top:6px;font-weight:550;color:var(--text)">Drop any file to hash or click to browse</div>
        <div style="font-size:12px;margin-top:2px">Files are hashed entirely in local memory — nothing leaves your machine.</div>
        <input type="file" id="hashFileInput" class="hidden" />
      </div>

      <div class="mt-2">
        <label style="display:block;font-size:12.5px;font-weight:550">Expected Hash (optional — paste SHA-256, SHA-512, SHA-1, or MD5 to verify)
          <input type="text" id="expectedHashInput" class="input mono mt-1" placeholder="Paste expected hex checksum..." spellcheck="false" />
        </label>
      </div>
      <div id="hashResultsArea" class="mt-2"></div>
    </div>

    <div id="zipSectionArea"></div>
  `;

  const updateHashMatch = () => {
    const badgeEl = document.getElementById('hashMatchBadge');
    const exp = (document.getElementById('expectedHashInput').value || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!exp || !hashState) {
      badgeEl.innerHTML = '';
      return;
    }
    const entries = Object.entries(hashState.digests);
    const hit = entries.find(([, val]) => val && val.toLowerCase() === exp);
    if (hit) {
      badgeEl.innerHTML = `<span class="badge badge-low">${ICONS.check}<span>MATCH (${hit[0].toUpperCase()})</span></span>`;
    } else {
      badgeEl.innerHTML = `<span class="badge badge-critical">${ICONS.x}<span>MISMATCH</span></span>`;
    }
  };

  const drawHashResults = () => {
    const area = document.getElementById('hashResultsArea');
    if (!hashState) {
      area.innerHTML = '';
      return;
    }
    const rows = [
      ['SHA-256', hashState.digests.sha256],
      ['SHA-512', hashState.digests.sha512],
      ['SHA-1', hashState.digests.sha1],
      ['MD5', hashState.digests.md5],
    ];
    area.innerHTML = `
      <div class="flex-between mb-2" style="font-size:12.5px">
        <span><strong>${ctx.escapeHtml(hashState.name)}</strong></span>
        <span class="mono muted">${fmtBytes(hashState.size)}</span>
      </div>
      <table class="data-table">
        <tbody>
          ${rows
            .map(
              ([label, val]) => `
            <tr>
              <td style="width:92px;font-weight:600">${label}</td>
              <td class="mono" style="word-break:break-all;font-size:12px">${val ? ctx.escapeHtml(val) : '<span class="muted">Requires secure context (localhost/HTTPS)</span>'}</td>
              <td style="width:76px;text-align:right">
                ${val ? `<button class="btn btn-sm" data-copyhash="${ctx.escapeHtml(val)}">${ICONS.copy}<span>Copy</span></button>` : ''}
              </td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
    area.querySelectorAll('[data-copyhash]').forEach((b) =>
      b.addEventListener('click', () => copyText(b.dataset.copyhash, ctx, 'Checksum copied'))
    );
    updateHashMatch();
  };

  document.getElementById('expectedHashInput').addEventListener('input', updateHashMatch);

  bindDropzone(document.getElementById('hashDropZone'), document.getElementById('hashFileInput'), async (files) => {
    const file = files[0];
    if (!file) return;
    const area = document.getElementById('hashResultsArea');
    area.innerHTML = `<div class="muted" style="font-size:13px">Computing digests for ${ctx.escapeHtml(file.name)}...</div>`;
    try {
      const buf = await file.arrayBuffer();
      const [sha256, sha512, sha1] = await Promise.all([
        digestHex('SHA-256', buf),
        digestHex('SHA-512', buf),
        digestHex('SHA-1', buf),
      ]);
      const md5 = md5Bytes(new Uint8Array(buf));
      hashState = { name: file.name, size: file.size, digests: { sha256, sha512, sha1, md5 } };
      drawHashResults();
    } catch (err) {
      area.innerHTML = `<div class="callout-warn">${ctx.escapeHtml(err.message)}</div>`;
    }
  });

  // ZIP Creator & Inspector Section
  const drawZipSection = () => {
    const wrap = document.getElementById('zipSectionArea');
    if (!window.fflate) {
      wrap.innerHTML = `
        <div class="callout-warn">
          <div class="flex-row" style="gap:8px;margin-bottom:4px">${ICONS.alert}<strong>ZIP library unavailable locally</strong></div>
          <div class="muted" style="font-size:13px"><code>window.fflate</code> was not detected. Verify that <code>public/vendor/fflate.js</code> is present and included in <code>public/index.html</code>.</div>
        </div>
      `;
      return;
    }

    const totalBundleBytes = zipBundle.reduce((s, f) => s + f.size, 0);
    const inspectedFiles = inspectedZip ? inspectedZip.entries.filter((e) => !e.isDir) : [];
    const inspectedUncompressed = inspectedFiles.reduce((s, e) => s + e.bytes.length, 0);

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3 style="margin:0 0 4px;font-size:15px;font-weight:600">ZIP Archive Creator</h3>
          <div class="muted mb-2" style="font-size:12.5px">Bundle multiple files into a single downloadable .zip archive.</div>

          <div class="dropzone" id="zipCreateZone" tabindex="0" role="button">
            ${ICONS.upload}
            <div style="margin-top:6px;font-weight:550;color:var(--text)">Drop files to add to ZIP</div>
            <input type="file" id="zipCreateInput" multiple class="hidden" />
          </div>

          ${
            zipBundle.length
              ? `
            <div style="max-height:220px;overflow-y:auto;margin-top:12px">
              <table class="data-table">
                <thead><tr><th>File</th><th>Size</th><th style="width:44px"></th></tr></thead>
                <tbody>
                  ${zipBundle
                    .map(
                      (f, i) => `
                    <tr>
                      <td style="word-break:break-word">${ctx.escapeHtml(f.name)}</td>
                      <td class="mono muted">${fmtBytes(f.size)}</td>
                      <td style="text-align:right"><button class="btn btn-sm btn-danger" data-zrm="${i}">${ICONS.x}</button></td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
            <div class="flex-row mt-2">
              <input type="text" id="zipOutName" class="input" value="archive.zip" style="flex:1" aria-label="Archive filename" />
              <select id="zipLevel" class="select" style="width:140px" aria-label="Compression level">
                <option value="6" selected>Standard (6)</option>
                <option value="1">Fast (1)</option>
                <option value="9">Maximum (9)</option>
                <option value="0">Store (0)</option>
              </select>
            </div>
            <div class="flex-between mt-2">
              <span class="mono muted" style="font-size:12px">${zipBundle.length} files &middot; ${fmtBytes(totalBundleBytes)}</span>
              <div class="flex-row">
                <button class="btn btn-sm" id="btnZipClear">Clear</button>
                <button class="btn btn-primary btn-sm" id="btnBuildZip">${ICONS.download}<span>Download ZIP</span></button>
              </div>
            </div>`
              : ''
          }
        </div>

        <div class="card">
          <h3 style="margin:0 0 4px;font-size:15px;font-weight:600">ZIP Archive Inspector</h3>
          <div class="muted mb-2" style="font-size:12.5px">Inspect contents of an existing .zip archive and extract any file in one click.</div>

          <div class="dropzone" id="zipInspectZone" tabindex="0" role="button">
            ${ICONS.upload}
            <div style="margin-top:6px;font-weight:550;color:var(--text)">${inspectedZip ? ctx.escapeHtml(inspectedZip.name) : 'Drop a .zip file to inspect'}</div>
            <div style="font-size:12px;margin-top:2px">${inspectedZip ? `${inspectedFiles.length} files · ${fmtBytes(inspectedUncompressed)} uncompressed` : 'Unpacks locally in browser memory'}</div>
            <input type="file" id="zipInspectInput" accept=".zip,application/zip" class="hidden" />
          </div>

          ${
            inspectedZip
              ? `
            <div style="max-height:260px;overflow-y:auto;margin-top:12px">
              <table class="data-table">
                <thead><tr><th>Path</th><th>Size</th><th style="text-align:right">Extract</th></tr></thead>
                <tbody>
                  ${inspectedFiles
                    .map(
                      (e, i) => `
                    <tr>
                      <td class="mono" style="font-size:12px;word-break:break-all">${ctx.escapeHtml(e.path)}</td>
                      <td class="mono muted" style="font-size:12px">${fmtBytes(e.bytes.length)}</td>
                      <td style="text-align:right"><button class="btn btn-sm" data-zext="${i}">${ICONS.download}</button></td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
              : ''
          }
        </div>
      </div>
    `;

    bindDropzone(document.getElementById('zipCreateZone'), document.getElementById('zipCreateInput'), async (files) => {
      for (const file of files) {
        zipBundle.push({ name: file.name, size: file.size, bytes: new Uint8Array(await file.arrayBuffer()) });
      }
      drawZipSection();
    });

    wrap.querySelectorAll('[data-zrm]').forEach((b) =>
      b.addEventListener('click', () => {
        zipBundle.splice(Number(b.dataset.zrm), 1);
        drawZipSection();
      })
    );
    document.getElementById('btnZipClear')?.addEventListener('click', () => {
      zipBundle.length = 0;
      drawZipSection();
    });
    document.getElementById('btnBuildZip')?.addEventListener('click', () => {
      try {
        const entries = {};
        const counts = new Map();
        for (const f of zipBundle) {
          let key = f.name;
          if (counts.has(key)) {
            const c = counts.get(key) + 1;
            counts.set(key, c);
            const dot = key.lastIndexOf('.');
            key = dot > 0 ? `${key.slice(0, dot)}-${c}${key.slice(dot)}` : `${key}-${c}`;
          } else {
            counts.set(key, 1);
          }
          entries[key] = f.bytes;
        }
        const level = Number(document.getElementById('zipLevel').value || 6);
        const zipped = window.fflate.zipSync(entries, { level });
        let outName = (document.getElementById('zipOutName').value || 'archive.zip').trim();
        if (!outName.toLowerCase().endsWith('.zip')) outName += '.zip';
        downloadBlob(new Blob([zipped], { type: 'application/zip' }), outName);
        ctx.toast(`Created ${outName} (${fmtBytes(zipped.length)})`);
      } catch (err) {
        ctx.toast(`ZIP creation failed: ${err.message}`);
      }
    });

    bindDropzone(document.getElementById('zipInspectZone'), document.getElementById('zipInspectInput'), async (files) => {
      const file = files[0];
      if (!file) return;
      try {
        const raw = new Uint8Array(await file.arrayBuffer());
        const unpacked = window.fflate.unzipSync(raw);
        const entries = Object.entries(unpacked).map(([path, bytes]) => ({
          path,
          bytes,
          isDir: path.endsWith('/') && bytes.length === 0,
        }));
        inspectedZip = { name: file.name, size: file.size, entries };
        drawZipSection();
      } catch (err) {
        ctx.toast(`Could not read ZIP: ${err.message}`);
      }
    });

    wrap.querySelectorAll('[data-zext]').forEach((b) =>
      b.addEventListener('click', () => {
        const entry = inspectedFiles[Number(b.dataset.zext)];
        if (!entry) return;
        const base = entry.path.split('/').pop() || 'extracted.bin';
        downloadBlob(new Blob([entry.bytes]), base);
      })
    );
  };

  drawZipSection();
}

// ============================================================================
// TAB 4: QR & Passwords (100% Pure JS — Zero Deps)
// ============================================================================
function escapeWifi(s) {
  return String(s || '').replace(/([\\;,:"])/g, '\\$1');
}

function renderQrPasswordTab(pane, ctx) {
  let qrPreset = 'text';
  let pwMode = 'random';
  let lastQr = null;
  let lastQrPayload = '';

  pane.innerHTML = `
    <div class="grid-2" style="align-items:start">
      <div class="card">
        <div class="flex-between mb-2">
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:600">Offline QR Code Generator</h3>
            <div class="muted" style="font-size:12px">ISO 18004 Byte-mode encoder (V1–V10, Reed-Solomon ECC M)</div>
          </div>
        </div>

        <div class="segmented-control mb-2" id="qrPresetBar">
          <button class="active" data-qrp="text">Text / URL</button>
          <button data-qrp="wifi">Wi-Fi Network</button>
          <button data-qrp="vcard">Emergency vCard</button>
        </div>

        <div id="qrFormArea"></div>

        <div id="qrPreviewWrap" class="mt-2" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--border)">
          <div id="qrSvgBox" style="background:#ffffff;border:1px solid var(--border);border-radius:6px;padding:8px;line-height:0;flex-shrink:0"></div>
          <div style="flex:1;min-width:170px">
            <div id="qrMetaText" class="mono muted" style="font-size:12px;margin-bottom:10px"></div>
            <div class="flex-row">
              <button class="btn btn-primary btn-sm" id="btnQrSvg">${ICONS.download}<span>SVG</span></button>
              <button class="btn btn-sm" id="btnQrPng">${ICONS.download}<span>PNG</span></button>
              <button class="btn btn-sm" id="btnQrCopy">${ICONS.copy}<span>Payload</span></button>
            </div>
          </div>
        </div>
        <div id="qrErrorBox" class="callout-warn mt-2 hidden" style="margin-bottom:0"></div>
      </div>

      <div class="card">
        <div class="flex-between mb-2">
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:600">CSPRNG Password &amp; Passphrase</h3>
            <div class="muted" style="font-size:12px">Unbiased cryptographic randomness via <code>crypto.getRandomValues</code></div>
          </div>
          <span class="badge badge-low" id="pwEntropyBadge">—</span>
        </div>

        <div class="segmented-control mb-2" id="pwModeBar">
          <button class="active" data-pwm="random">Random Password</button>
          <button data-pwm="diceware">Diceware Passphrase</button>
        </div>

        <div style="display:flex;align-items:center;gap:8px;padding:12px;border:1px solid var(--border);border-radius:6px;background:var(--surface-alt);margin-bottom:14px">
          <div id="pwOutput" class="mono" style="flex:1;font-size:15px;font-weight:600;word-break:break-all;user-select:all"></div>
          <button class="btn btn-sm" id="btnPwCopy" title="Copy">${ICONS.copy}<span>Copy</span></button>
          <button class="btn btn-primary btn-sm" id="btnPwRegen" title="Regenerate">${ICONS.refresh}</button>
        </div>

        <div id="pwControlsArea"></div>
        <div id="pwBatchArea" class="mt-2"></div>
      </div>
    </div>
  `;

  // --- QR Code Logic ---
  const renderQrForm = () => {
    const form = document.getElementById('qrFormArea');
    if (qrPreset === 'text') {
      form.innerHTML = `
        <label style="display:block;font-size:12.5px;font-weight:550">Text or URL
          <textarea id="qrTextVal" class="textarea mono mt-1" style="min-height:76px" placeholder="https://example.local or any text...">http://localhost:8080</textarea>
        </label>
      `;
    } else if (qrPreset === 'wifi') {
      form.innerHTML = `
        <div class="grid-2" style="gap:10px">
          <label style="font-size:12.5px;font-weight:550">Network Name (SSID)
            <input type="text" id="qrWifiSsid" class="input mt-1" value="BaseCamp-LAN" />
          </label>
          <label style="font-size:12.5px;font-weight:550">Security
            <select id="qrWifiSec" class="select mt-1">
              <option value="WPA" selected>WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">Open (No password)</option>
            </select>
          </label>
          <label style="font-size:12.5px;font-weight:550">Password
            <input type="text" id="qrWifiPass" class="input mono mt-1" value="field-manual-2026" />
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;padding-top:20px;cursor:pointer">
            <input type="checkbox" id="qrWifiHidden" />
            <span>Hidden SSID</span>
          </label>
        </div>
      `;
    } else {
      form.innerHTML = `
        <div class="grid-2" style="gap:10px">
          <label style="font-size:12.5px;font-weight:550">Full Name
            <input type="text" id="qrVcName" class="input mt-1" value="Alex Mercer" />
          </label>
          <label style="font-size:12.5px;font-weight:550">Phone
            <input type="text" id="qrVcPhone" class="input mono mt-1" value="+1-555-0199" />
          </label>
          <label style="font-size:12.5px;font-weight:550">ICE Contact
            <input type="text" id="qrVcIce" class="input mt-1" value="Sam Mercer +1-555-0142" />
          </label>
          <label style="font-size:12.5px;font-weight:550">Medical / Blood Type
            <input type="text" id="qrVcNote" class="input mt-1" value="Blood O+, No allergies" />
          </label>
        </div>
      `;
    }
    form.querySelectorAll('input, textarea, select').forEach((el) => el.addEventListener('input', updateQr));
    updateQr();
  };

  const buildQrPayload = () => {
    if (qrPreset === 'text') return document.getElementById('qrTextVal')?.value || '';
    if (qrPreset === 'wifi') {
      const sec = document.getElementById('qrWifiSec')?.value || 'WPA';
      const ssid = escapeWifi(document.getElementById('qrWifiSsid')?.value || '');
      const pass = sec === 'nopass' ? '' : escapeWifi(document.getElementById('qrWifiPass')?.value || '');
      const hid = document.getElementById('qrWifiHidden')?.checked ? 'H:true;' : '';
      return `WIFI:T:${sec};S:${ssid};P:${pass};${hid};`;
    }
    const name = (document.getElementById('qrVcName')?.value || '').trim();
    const phone = (document.getElementById('qrVcPhone')?.value || '').trim();
    const ice = (document.getElementById('qrVcIce')?.value || '').trim();
    const note = (document.getElementById('qrVcNote')?.value || '').trim();
    const noteCombined = [note, ice ? `ICE: ${ice}` : ''].filter(Boolean).join(' | ');
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${name}`,
      phone ? `TEL:${phone}` : null,
      noteCombined ? `NOTE:${noteCombined}` : null,
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const updateQr = () => {
    const payload = buildQrPayload();
    lastQrPayload = payload;
    const errBox = document.getElementById('qrErrorBox');
    const wrap = document.getElementById('qrPreviewWrap');
    try {
      const qr = encodeQrCode(payload);
      lastQr = qr;
      errBox.classList.add('hidden');
      wrap.classList.remove('hidden');
      document.getElementById('qrSvgBox').innerHTML = qrToSvg(qr, 4);
      document.getElementById('qrMetaText').innerHTML = `Version ${qr.version} &middot; ${qr.size}×${qr.size} modules<br/>ECC Level M &middot; ${qr.byteLength} / 213 bytes`;
    } catch (err) {
      lastQr = null;
      wrap.classList.add('hidden');
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    }
  };

  document.getElementById('qrPresetBar').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      qrPreset = btn.dataset.qrp;
      document.getElementById('qrPresetBar').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      renderQrForm();
    });
  });

  document.getElementById('btnQrSvg').addEventListener('click', () => {
    if (!lastQr) return;
    downloadText(qrToSvg(lastQr, 4), `qrcode-v${lastQr.version}.svg`, 'image/svg+xml;charset=utf-8');
  });
  document.getElementById('btnQrPng').addEventListener('click', async () => {
    if (!lastQr) return;
    const blob = await qrToPngBlob(lastQr, 512, 4);
    if (blob) downloadBlob(blob, `qrcode-v${lastQr.version}.png`);
  });
  document.getElementById('btnQrCopy').addEventListener('click', () => {
    if (lastQrPayload) copyText(lastQrPayload, ctx, 'QR payload copied');
  });

  renderQrForm();

  // --- Password & Passphrase Logic ---
  const pwOpts = {
    len: 20,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
    noAmbig: false,
    words: 6,
    sep: '-',
    cap: false,
    addNum: false,
  };

  const generatePassword = () => {
    if (pwMode === 'random') {
      const sets = [];
      const filterAmb = (s) => (pwOpts.noAmbig ? s.replace(/[0O1lI]/g, '') : s);
      if (pwOpts.upper) sets.push(filterAmb('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
      if (pwOpts.lower) sets.push(filterAmb('abcdefghijklmnopqrstuvwxyz'));
      if (pwOpts.digits) sets.push(filterAmb('0123456789'));
      if (pwOpts.symbols) sets.push('!@#$%^&*-_=+?');
      if (!sets.length) sets.push('abcdefghijklmnopqrstuvwxyz');

      const pool = sets.join('');
      const chars = [];
      for (const s of sets) chars.push(s[csprngInt(s.length)]);
      while (chars.length < pwOpts.len) chars.push(pool[csprngInt(pool.length)]);
      // Fisher-Yates shuffle
      for (let i = chars.length - 1; i > 0; i--) {
        const j = csprngInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      const entropy = pwOpts.len * Math.log2(pool.length);
      return { value: chars.slice(0, pwOpts.len).join(''), entropy };
    }

    const picked = [];
    for (let i = 0; i < pwOpts.words; i++) {
      let w = DICEWARE_WORDS[csprngInt(DICEWARE_WORDS.length)];
      if (pwOpts.cap) w = w[0].toUpperCase() + w.slice(1);
      picked.push(w);
    }
    let res = picked.join(pwOpts.sep);
    let entropy = pwOpts.words * Math.log2(DICEWARE_WORDS.length);
    if (pwOpts.addNum) {
      res += `${pwOpts.sep}${String(csprngInt(100)).padStart(2, '0')}`;
      entropy += Math.log2(100);
    }
    return { value: res, entropy };
  };

  const refreshPw = () => {
    const { value, entropy } = generatePassword();
    document.getElementById('pwOutput').textContent = value;
    const badge = document.getElementById('pwEntropyBadge');
    const strength = entropy >= 100 ? 'Very Strong' : entropy >= 72 ? 'Strong' : entropy >= 50 ? 'Moderate' : 'Weak';
    badge.className = `badge ${entropy >= 72 ? 'badge-low' : entropy >= 50 ? 'badge-high' : 'badge-critical'}`;
    badge.textContent = `${entropy.toFixed(1)} bits · ${strength}`;
  };

  const renderPwControls = () => {
    const area = document.getElementById('pwControlsArea');
    if (pwMode === 'random') {
      area.innerHTML = `
        <label style="display:block;font-size:12.5px;font-weight:550">
          <span class="flex-between"><span>Length</span><span class="mono" id="pwLenVal">${pwOpts.len} chars</span></span>
          <input type="range" id="pwLen" min="8" max="64" value="${pwOpts.len}" style="width:100%;margin-top:6px" />
        </label>
        <div class="grid-2 mt-2" style="gap:8px;font-size:13px">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwUpper" ${pwOpts.upper ? 'checked' : ''} /> Uppercase (A–Z)</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwLower" ${pwOpts.lower ? 'checked' : ''} /> Lowercase (a–z)</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwDigits" ${pwOpts.digits ? 'checked' : ''} /> Digits (0–9)</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwSymbols" ${pwOpts.symbols ? 'checked' : ''} /> Symbols (!@#...)</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwNoAmb" ${pwOpts.noAmbig ? 'checked' : ''} /> Exclude ambiguous (0O1lI)</label>
        </div>
        <div class="mt-2"><button class="btn btn-sm" id="btnPwBatch">Generate 5 candidates</button></div>
      `;
      document.getElementById('pwLen').addEventListener('input', (e) => {
        pwOpts.len = Number(e.target.value);
        document.getElementById('pwLenVal').textContent = `${pwOpts.len} chars`;
        refreshPw();
      });
      [
        ['pwUpper', 'upper'],
        ['pwLower', 'lower'],
        ['pwDigits', 'digits'],
        ['pwSymbols', 'symbols'],
        ['pwNoAmb', 'noAmbig'],
      ].forEach(([id, key]) => {
        document.getElementById(id).addEventListener('change', (e) => {
          pwOpts[key] = e.target.checked;
          refreshPw();
        });
      });
    } else {
      area.innerHTML = `
        <label style="display:block;font-size:12.5px;font-weight:550">
          <span class="flex-between"><span>Word Count (256-word curated list)</span><span class="mono" id="pwWordVal">${pwOpts.words} words</span></span>
          <input type="range" id="pwWords" min="4" max="8" value="${pwOpts.words}" style="width:100%;margin-top:6px" />
        </label>
        <div class="grid-2 mt-2" style="gap:10px;align-items:end">
          <label style="font-size:12.5px;font-weight:550">Separator
            <select id="pwSep" class="select mt-1">
              <option value="-" ${pwOpts.sep === '-' ? 'selected' : ''}>Hyphen (-)</option>
              <option value=" " ${pwOpts.sep === ' ' ? 'selected' : ''}>Space</option>
              <option value="." ${pwOpts.sep === '.' ? 'selected' : ''}>Period (.)</option>
              <option value="_" ${pwOpts.sep === '_' ? 'selected' : ''}>Underscore (_)</option>
              <option value="" ${pwOpts.sep === '' ? 'selected' : ''}>None</option>
            </select>
          </label>
          <div style="display:flex;flex-direction:column;gap:6px;font-size:13px">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwCap" ${pwOpts.cap ? 'checked' : ''} /> Capitalize words</label>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="pwAddNum" ${pwOpts.addNum ? 'checked' : ''} /> Append 2-digit number</label>
          </div>
        </div>
        <div class="mt-2"><button class="btn btn-sm" id="btnPwBatch">Generate 5 candidates</button></div>
      `;
      document.getElementById('pwWords').addEventListener('input', (e) => {
        pwOpts.words = Number(e.target.value);
        document.getElementById('pwWordVal').textContent = `${pwOpts.words} words`;
        refreshPw();
      });
      document.getElementById('pwSep').addEventListener('change', (e) => {
        pwOpts.sep = e.target.value;
        refreshPw();
      });
      document.getElementById('pwCap').addEventListener('change', (e) => {
        pwOpts.cap = e.target.checked;
        refreshPw();
      });
      document.getElementById('pwAddNum').addEventListener('change', (e) => {
        pwOpts.addNum = e.target.checked;
        refreshPw();
      });
    }

    document.getElementById('btnPwBatch').addEventListener('click', () => {
      const list = Array.from({ length: 5 }, () => generatePassword().value);
      const batch = document.getElementById('pwBatchArea');
      batch.innerHTML = `
        <div style="border:1px solid var(--border);border-radius:6px;overflow:hidden">
          ${list
            .map(
              (v) => `
            <div class="flex-between" style="padding:6px 10px;border-bottom:1px solid var(--border);font-size:12.5px">
              <span class="mono" style="word-break:break-all">${ctx.escapeHtml(v)}</span>
              <button class="btn btn-sm" data-cpw="${ctx.escapeHtml(v)}">${ICONS.copy}</button>
            </div>`
            )
            .join('')}
        </div>
      `;
      batch.querySelectorAll('[data-cpw]').forEach((b) =>
        b.addEventListener('click', () => copyText(b.dataset.cpw, ctx, 'Password copied'))
      );
    });

    document.getElementById('pwBatchArea').innerHTML = '';
    refreshPw();
  };

  document.getElementById('pwModeBar').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      pwMode = btn.dataset.pwm;
      document.getElementById('pwModeBar').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      renderPwControls();
    });
  });

  document.getElementById('btnPwRegen').addEventListener('click', refreshPw);
  document.getElementById('btnPwCopy').addEventListener('click', () => {
    const val = document.getElementById('pwOutput').textContent;
    if (val) copyText(val, ctx, 'Copied to clipboard');
  });

  renderPwControls();
}

// ============================================================================
// TAB 5: Text & Data Lab (6 Local Utilities)
// ============================================================================
function renderTextLabTab(pane, ctx, registerCleanup) {
  let subTool = 'json';
  let clockTimer = null;
  const stopClock = () => {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
  registerCleanup(stopClock);

  const TOOLS = [
    ['json', 'JSON'],
    ['base64', 'Base64 & URL'],
    ['csv', 'CSV &harr; JSON'],
    ['regex', 'Regex Tester'],
    ['diff', 'Text Diff'],
    ['epoch', 'Epoch / Time'],
  ];

  function draw() {
    stopClock();
    pane.innerHTML = `
      <div class="mb-2">
        <div class="segmented-control" role="tablist">
          ${TOOLS.map(([id, label]) => `<button class="${subTool === id ? 'active' : ''}" data-tlab="${id}">${label}</button>`).join('')}
        </div>
      </div>
      <div id="textLabPane"></div>
    `;
    pane.querySelectorAll('[data-tlab]').forEach((b) =>
      b.addEventListener('click', () => {
        subTool = b.dataset.tlab;
        draw();
      })
    );
    const sub = document.getElementById('textLabPane');
    if (subTool === 'json') drawJsonTool(sub, ctx);
    else if (subTool === 'base64') drawBase64UrlTool(sub, ctx);
    else if (subTool === 'csv') drawCsvJsonTool(sub, ctx);
    else if (subTool === 'regex') drawRegexTool(sub, ctx);
    else if (subTool === 'diff') drawDiffTool(sub, ctx);
    else drawEpochTool(sub, ctx, (id) => { clockTimer = id; });
  }

  draw();
}

function drawJsonTool(sub, ctx) {
  sub.innerHTML = `
    <div class="card">
      <div class="flex-between mb-2">
        <div class="flex-row">
          <button class="btn btn-primary btn-sm" id="btnJsonFmt">Format</button>
          <button class="btn btn-sm" id="btnJsonMin">Minify</button>
          <button class="btn btn-sm" id="btnJsonSort">Sort Keys</button>
          <select id="jsonIndent" class="select" style="width:120px;padding:5px 8px;font-size:12px">
            <option value="2" selected>2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="\t">Tab</option>
          </select>
          <button class="btn btn-sm" id="btnJsonCopy">${ICONS.copy}<span>Copy</span></button>
        </div>
        <span id="jsonStatusBadge" class="badge badge-low">Ready</span>
      </div>
      <textarea id="jsonArea" class="textarea mono" style="min-height:280px" spellcheck="false">{"tool":"Offline Toolbox","localOnly":true,"modules":["pdf","images","zip","qr","text","diagnostics"]}</textarea>
      <div id="jsonErrorMsg" class="callout-warn mt-2 hidden" style="margin-bottom:0"></div>
    </div>
  `;

  const area = document.getElementById('jsonArea');
  const badge = document.getElementById('jsonStatusBadge');
  const errEl = document.getElementById('jsonErrorMsg');

  const sortDeep = (val) => {
    if (Array.isArray(val)) return val.map(sortDeep);
    if (val && typeof val === 'object') {
      return Object.keys(val)
        .sort()
        .reduce((acc, k) => {
          acc[k] = sortDeep(val[k]);
          return acc;
        }, {});
    }
    return val;
  };

  const validate = () => {
    const raw = area.value.trim();
    if (!raw) {
      badge.className = 'badge badge-low';
      badge.textContent = 'Empty';
      errEl.classList.add('hidden');
      return null;
    }
    try {
      const parsed = JSON.parse(raw);
      const kind = Array.isArray(parsed) ? `Array (${parsed.length})` : parsed && typeof parsed === 'object' ? `Object (${Object.keys(parsed).length} keys)` : typeof parsed;
      badge.className = 'badge badge-low';
      badge.textContent = `Valid JSON · ${kind}`;
      errEl.classList.add('hidden');
      return parsed;
    } catch (err) {
      badge.className = 'badge badge-critical';
      badge.textContent = 'Syntax Error';
      const posMatch = err.message.match(/position\s+(\d+)/i);
      let lineHint = '';
      if (posMatch) {
        const pos = Number(posMatch[1]);
        const upTo = area.value.slice(0, pos);
        const line = upTo.split('\n').length;
        const col = pos - upTo.lastIndexOf('\n');
        lineHint = ` (Line ${line}, Col ${col})`;
      }
      errEl.textContent = `${err.message}${lineHint}`;
      errEl.classList.remove('hidden');
      return null;
    }
  };

  const getIndent = () => {
    const v = document.getElementById('jsonIndent').value;
    return v === '\t' ? '\t' : Number(v);
  };

  area.addEventListener('input', validate);
  document.getElementById('btnJsonFmt').addEventListener('click', () => {
    const obj = validate();
    if (obj !== null) {
      area.value = JSON.stringify(obj, null, getIndent());
      validate();
    }
  });
  document.getElementById('btnJsonMin').addEventListener('click', () => {
    const obj = validate();
    if (obj !== null) {
      area.value = JSON.stringify(obj);
      validate();
    }
  });
  document.getElementById('btnJsonSort').addEventListener('click', () => {
    const obj = validate();
    if (obj !== null) {
      area.value = JSON.stringify(sortDeep(obj), null, getIndent());
      validate();
    }
  });
  document.getElementById('btnJsonCopy').addEventListener('click', () => copyText(area.value, ctx, 'JSON copied'));
  validate();
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToUtf8(b64) {
  const bin = atob(b64.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

function drawBase64UrlTool(sub, ctx) {
  sub.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="flex-between mb-2">
          <h3 style="margin:0;font-size:14.5px;font-weight:600">Base64 (UTF-8 Safe)</h3>
          <button class="btn btn-sm" id="btnB64Copy">${ICONS.copy}<span>Copy Output</span></button>
        </div>
        <textarea id="b64In" class="textarea mono" style="min-height:110px" placeholder="Plain text or Base64 string..."></textarea>
        <div class="flex-row mt-1 mb-2">
          <button class="btn btn-primary btn-sm" id="btnB64Enc">Encode &rarr; Base64</button>
          <button class="btn btn-sm" id="btnB64Dec">Decode &rarr; UTF-8</button>
        </div>
        <textarea id="b64Out" class="textarea mono" style="min-height:110px" readonly placeholder="Result..."></textarea>
      </div>

      <div class="card">
        <div class="flex-between mb-2">
          <h3 style="margin:0;font-size:14.5px;font-weight:600">URL Component Encoder</h3>
          <button class="btn btn-sm" id="btnUrlCopy">${ICONS.copy}<span>Copy Output</span></button>
        </div>
        <textarea id="urlIn" class="textarea mono" style="min-height:110px" placeholder="Text or percent-encoded URL..."></textarea>
        <div class="flex-row mt-1 mb-2">
          <button class="btn btn-primary btn-sm" id="btnUrlEnc">Encode Component</button>
          <button class="btn btn-sm" id="btnUrlDec">Decode Component</button>
        </div>
        <textarea id="urlOut" class="textarea mono" style="min-height:110px" readonly placeholder="Result..."></textarea>
      </div>
    </div>
  `;

  document.getElementById('btnB64Enc').addEventListener('click', () => {
    try {
      document.getElementById('b64Out').value = utf8ToBase64(document.getElementById('b64In').value);
    } catch (e) {
      ctx.toast(`Base64 encode error: ${e.message}`);
    }
  });
  document.getElementById('btnB64Dec').addEventListener('click', () => {
    try {
      document.getElementById('b64Out').value = base64ToUtf8(document.getElementById('b64In').value);
    } catch (e) {
      ctx.toast(`Invalid Base64: ${e.message}`);
    }
  });
  document.getElementById('btnB64Copy').addEventListener('click', () => copyText(document.getElementById('b64Out').value, ctx));

  document.getElementById('btnUrlEnc').addEventListener('click', () => {
    document.getElementById('urlOut').value = encodeURIComponent(document.getElementById('urlIn').value);
  });
  document.getElementById('btnUrlDec').addEventListener('click', () => {
    try {
      document.getElementById('urlOut').value = decodeURIComponent(document.getElementById('urlIn').value);
    } catch (e) {
      ctx.toast(`Malformed URL encoding: ${e.message}`);
    }
  });
  document.getElementById('btnUrlCopy').addEventListener('click', () => copyText(document.getElementById('urlOut').value, ctx));
}

function drawCsvJsonTool(sub, ctx) {
  sub.innerHTML = `
    <div class="card">
      <div class="flex-between mb-2">
        <div class="flex-row">
          <button class="btn btn-primary btn-sm" id="btnCsvToJson">CSV &rarr; JSON</button>
          <button class="btn btn-primary btn-sm" id="btnJsonToCsv">JSON &rarr; CSV</button>
          <select id="csvDelim" class="select" style="width:130px;padding:5px 8px;font-size:12px">
            <option value="," selected>Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value="\t">Tab (TSV)</option>
          </select>
          <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer">
            <input type="checkbox" id="csvHeaders" checked /> Header row
          </label>
        </div>
        <div class="flex-row">
          <button class="btn btn-sm" id="btnDlCsv">${ICONS.download}<span>CSV</span></button>
          <button class="btn btn-sm" id="btnDlJson">${ICONS.download}<span>JSON</span></button>
        </div>
      </div>

      <div class="grid-2">
        <label style="font-size:12.5px;font-weight:550">CSV
          <textarea id="csvInput" class="textarea mono mt-1" style="min-height:240px" spellcheck="false">item,qty,unit,category
Water Filter,2,pcs,Hydration
"Bleach, 6% Unscented",1,bottle,Sanitation
AA Lithium Batteries,24,pcs,Power</textarea>
        </label>
        <label style="font-size:12.5px;font-weight:550">JSON
          <textarea id="csvJsonInput" class="textarea mono mt-1" style="min-height:240px" spellcheck="false" placeholder="Converted JSON array appears here..."></textarea>
        </label>
      </div>
    </div>
  `;

  const csvEl = document.getElementById('csvInput');
  const jsonEl = document.getElementById('csvJsonInput');
  const getDelim = () => document.getElementById('csvDelim').value;

  const toJson = () => {
    const rows = parseCsv(csvEl.value.trim(), getDelim());
    if (!rows.length) {
      jsonEl.value = '[]';
      return;
    }
    const useHdr = document.getElementById('csvHeaders').checked;
    if (useHdr) {
      const headers = rows[0].map((h, i) => h.trim() || `col_${i + 1}`);
      const objs = rows.slice(1).map((r) => {
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = r[i] ?? '';
        });
        return obj;
      });
      jsonEl.value = JSON.stringify(objs, null, 2);
    } else {
      jsonEl.value = JSON.stringify(rows, null, 2);
    }
  };

  document.getElementById('btnCsvToJson').addEventListener('click', toJson);
  document.getElementById('btnJsonToCsv').addEventListener('click', () => {
    try {
      const data = JSON.parse(jsonEl.value);
      const delim = getDelim();
      const arr = Array.isArray(data) ? data : [data];
      if (!arr.length) {
        csvEl.value = '';
        return;
      }
      if (Array.isArray(arr[0])) {
        csvEl.value = arr.map((r) => r.map((v) => toCsvField(v, delim)).join(delim)).join('\n');
      } else if (arr[0] && typeof arr[0] === 'object') {
        const keys = Array.from(new Set(arr.flatMap((o) => Object.keys(o || {}))));
        const lines = [keys.map((k) => toCsvField(k, delim)).join(delim)];
        for (const obj of arr) {
          lines.push(keys.map((k) => toCsvField(obj?.[k], delim)).join(delim));
        }
        csvEl.value = lines.join('\n');
      } else {
        csvEl.value = arr.map((v) => toCsvField(v, delim)).join('\n');
      }
    } catch (err) {
      ctx.toast(`Invalid JSON: ${err.message}`);
    }
  });
  document.getElementById('btnDlCsv').addEventListener('click', () => downloadText(csvEl.value, 'data.csv', 'text/csv;charset=utf-8'));
  document.getElementById('btnDlJson').addEventListener('click', () => downloadText(jsonEl.value, 'data.json', 'application/json;charset=utf-8'));
  toJson();
}

function drawRegexTool(sub, ctx) {
  sub.innerHTML = `
    <div class="card">
      <div class="flex-row mb-2" style="align-items:center">
        <input type="text" id="rxPattern" class="input mono" style="flex:1" value="(\\d{3})\\.(\\d{3})\\s*MHz" placeholder="Regular expression pattern..." spellcheck="false" />
        <label style="display:inline-flex;align-items:center;gap:4px;font-size:12.5px" class="mono"><input type="checkbox" id="rxG" checked /> g</label>
        <label style="display:inline-flex;align-items:center;gap:4px;font-size:12.5px" class="mono"><input type="checkbox" id="rxI" checked /> i</label>
        <label style="display:inline-flex;align-items:center;gap:4px;font-size:12.5px" class="mono"><input type="checkbox" id="rxM" /> m</label>
        <span id="rxCountBadge" class="badge badge-low">0 matches</span>
      </div>
      <div id="rxErr" class="callout-warn hidden"></div>

      <div class="grid-2">
        <label style="font-size:12.5px;font-weight:550">Test String
          <textarea id="rxInput" class="textarea mono mt-1" style="min-height:170px" spellcheck="false">NOAA WX1: 162.400 MHz FM
Marine Ch16: 156.800 MHz FM
HAM 2m Simplex: 146.520 MHz FM</textarea>
        </label>
        <div>
          <div style="font-size:12.5px;font-weight:550;margin-bottom:8px">Highlighted Matches</div>
          <div id="rxHighlight" class="mono" style="min-height:170px;padding:10px 11px;border:1px solid var(--border);border-radius:6px;background:var(--surface-alt);white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.55"></div>
        </div>
      </div>
      <div id="rxMatchesTable" class="mt-2"></div>
    </div>
  `;

  const run = () => {
    const pat = document.getElementById('rxPattern').value;
    const text = document.getElementById('rxInput').value;
    const flags = `${document.getElementById('rxG').checked ? 'g' : ''}${document.getElementById('rxI').checked ? 'i' : ''}${document.getElementById('rxM').checked ? 'm' : ''}`;
    const errEl = document.getElementById('rxErr');
    const hlEl = document.getElementById('rxHighlight');
    const badge = document.getElementById('rxCountBadge');
    const tbl = document.getElementById('rxMatchesTable');

    if (!pat) {
      errEl.classList.add('hidden');
      hlEl.textContent = text;
      badge.className = 'badge badge-low';
      badge.textContent = '0 matches';
      tbl.innerHTML = '';
      return;
    }

    let re;
    try {
      re = new RegExp(pat, flags);
      errEl.classList.add('hidden');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
      badge.className = 'badge badge-critical';
      badge.textContent = 'Invalid regex';
      hlEl.textContent = text;
      tbl.innerHTML = '';
      return;
    }

    const matches = [];
    if (flags.includes('g')) {
      let m;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 1000) {
        matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
        if (m[0].length === 0) re.lastIndex++;
      }
    } else {
      const m = re.exec(text);
      if (m) matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
    }

    badge.className = 'badge badge-low';
    badge.textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'}`;

    let html = '';
    let last = 0;
    for (const m of matches) {
      html += ctx.escapeHtml(text.slice(last, m.index));
      html += `<mark style="background:var(--accent-soft);color:var(--text);border-bottom:2px solid var(--accent);border-radius:2px;padding:0 1px">${ctx.escapeHtml(m.text)}</mark>`;
      last = m.index + m.text.length;
    }
    html += ctx.escapeHtml(text.slice(last));
    hlEl.innerHTML = html;

    if (!matches.length) {
      tbl.innerHTML = '';
      return;
    }
    tbl.innerHTML = `
      <table class="data-table">
        <thead><tr><th>#</th><th>Match</th><th>Range</th><th>Capture Groups</th></tr></thead>
        <tbody>
          ${matches
            .slice(0, 60)
            .map(
              (m, i) => `
            <tr>
              <td class="mono muted">${i + 1}</td>
              <td class="mono"><strong>${ctx.escapeHtml(m.text)}</strong></td>
              <td class="mono muted">${m.index}–${m.index + m.text.length}</td>
              <td class="mono" style="font-size:12px">${m.groups.length ? m.groups.map((g, gi) => `$${gi + 1}=${ctx.escapeHtml(g ?? '')}`).join('  ') : '<span class="muted">—</span>'}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  };

  ['rxPattern', 'rxInput', 'rxG', 'rxI', 'rxM'].forEach((id) => {
    document.getElementById(id).addEventListener('input', run);
    document.getElementById(id).addEventListener('change', run);
  });
  run();
}

function drawDiffTool(sub, ctx) {
  sub.innerHTML = `
    <div class="card">
      <div class="grid-2 mb-2">
        <label style="font-size:12.5px;font-weight:550">Original Text
          <textarea id="diffLeft" class="textarea mono mt-1" style="min-height:150px" spellcheck="false">server.port = 8080
storage.budgetMB = 700
kiwix.enabled = true
theme.default = light</textarea>
        </label>
        <label style="font-size:12.5px;font-weight:550">Modified Text
          <textarea id="diffRight" class="textarea mono mt-1" style="min-height:150px" spellcheck="false">server.port = 8080
storage.budgetMB = 700
kiwix.enabled = true
media.studio = true
theme.default = dark</textarea>
        </label>
      </div>

      <div class="flex-between mb-2">
        <div class="flex-row">
          <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer"><input type="checkbox" id="diffTrim" /> Ignore whitespace</label>
          <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer"><input type="checkbox" id="diffCase" /> Ignore case</label>
          <span id="diffStats" class="flex-row" style="gap:6px"></span>
        </div>
        <button class="btn btn-sm" id="btnCopyDiff">${ICONS.copy}<span>Copy Unified Diff</span></button>
      </div>

      <div id="diffOutput" class="mono" style="border:1px solid var(--border);border-radius:6px;overflow-x:auto;font-size:12.5px;line-height:1.55"></div>
    </div>
  `;

  let lastUnified = '';
  const run = () => {
    const leftLines = document.getElementById('diffLeft').value.split(/\r?\n/);
    const rightLines = document.getElementById('diffRight').value.split(/\r?\n/);
    const trim = document.getElementById('diffTrim').checked;
    const nocase = document.getElementById('diffCase').checked;
    const norm = (s) => {
      let x = trim ? s.trim().replace(/\s+/g, ' ') : s;
      if (nocase) x = x.toLowerCase();
      return x;
    };

    const rows = computeLineDiff(leftLines, rightLines, norm);
    let added = 0;
    let removed = 0;
    let eq = 0;
    for (const r of rows) {
      if (r.type === 'add') added++;
      else if (r.type === 'del') removed++;
      else eq++;
    }
    document.getElementById('diffStats').innerHTML = `
      <span class="badge badge-low">+${added} added</span>
      <span class="badge badge-critical">-${removed} removed</span>
      <span class="muted mono" style="font-size:12px">${eq} unchanged</span>
    `;
    lastUnified = rows.map((r) => `${r.type === 'add' ? '+' : r.type === 'del' ? '-' : ' '} ${r.text}`).join('\n');

    document.getElementById('diffOutput').innerHTML = rows
      .map((r) => {
        const bg = r.type === 'add' ? 'var(--accent-soft)' : r.type === 'del' ? 'var(--danger-soft)' : 'transparent';
        const color = r.type === 'add' ? 'var(--accent)' : r.type === 'del' ? 'var(--danger)' : 'var(--text-muted)';
        const sign = r.type === 'add' ? '+' : r.type === 'del' ? '-' : ' ';
        return `<div style="display:flex;background:${bg};padding:1px 8px;white-space:pre"><span style="width:36px;color:var(--text-muted);user-select:none">${r.oldNo ?? ''}</span><span style="width:36px;color:var(--text-muted);user-select:none">${r.newNo ?? ''}</span><span style="width:16px;font-weight:700;color:${color};user-select:none">${sign}</span><span style="flex:1">${ctx.escapeHtml(r.text)}</span></div>`;
      })
      .join('');
  };

  ['diffLeft', 'diffRight', 'diffTrim', 'diffCase'].forEach((id) => {
    document.getElementById(id).addEventListener('input', run);
    document.getElementById(id).addEventListener('change', run);
  });
  document.getElementById('btnCopyDiff').addEventListener('click', () => copyText(lastUnified, ctx, 'Diff copied'));
  run();
}

function drawEpochTool(sub, ctx, setTimer) {
  const nowSec = Math.floor(Date.now() / 1000);
  const toLocalInput = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  sub.innerHTML = `
    <div class="card mb-2">
      <div class="flex-between">
        <div>
          <div class="stat-label">Current System Clock</div>
          <div class="mono" style="font-size:18px;font-weight:650;margin-top:2px" id="epLiveSec">${nowSec}</div>
          <div class="mono muted" style="font-size:12px" id="epLiveIso">${new Date().toISOString()}</div>
        </div>
        <button class="btn btn-sm" id="btnCopyNow">${ICONS.copy}<span>Copy Unix Seconds</span></button>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 style="margin:0 0 10px;font-size:14.5px;font-weight:600">Timestamp / ISO &rarr; Human Date</h3>
        <div class="flex-row">
          <input type="text" id="epIn" class="input mono" style="flex:1" value="${nowSec}" placeholder="Unix seconds, ms, or ISO 8601..." />
          <button class="btn btn-sm" id="btnEpNow">Now</button>
        </div>
        <div id="epParsedOut" class="mt-2"></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 10px;font-size:14.5px;font-weight:600">Local Date &rarr; Unix Epoch</h3>
        <input type="datetime-local" id="epDateIn" step="1" class="input mono" value="${toLocalInput(new Date())}" />
        <div id="epDateOut" class="mt-2"></div>
      </div>
    </div>
  `;

  const tick = () => {
    const elSec = document.getElementById('epLiveSec');
    const elIso = document.getElementById('epLiveIso');
    if (!elSec || !elIso) return;
    const d = new Date();
    elSec.textContent = String(Math.floor(d.getTime() / 1000));
    elIso.textContent = `${d.toISOString()}  ·  Local: ${d.toLocaleString()}`;
  };
  tick();
  setTimer(setInterval(tick, 1000));

  document.getElementById('btnCopyNow').addEventListener('click', () =>
    copyText(String(Math.floor(Date.now() / 1000)), ctx, 'Unix timestamp copied')
  );

  const fmtRelative = (ms) => {
    const diff = Math.round((ms - Date.now()) / 1000);
    const abs = Math.abs(diff);
    const suffix = diff >= 0 ? 'from now' : 'ago';
    if (abs < 60) return `${abs}s ${suffix}`;
    if (abs < 3600) return `${Math.round(abs / 60)}m ${suffix}`;
    if (abs < 86400) return `${(abs / 3600).toFixed(1)}h ${suffix}`;
    return `${(abs / 86400).toFixed(1)}d ${suffix}`;
  };

  const parseInput = () => {
    const raw = document.getElementById('epIn').value.trim();
    const out = document.getElementById('epParsedOut');
    let d = null;
    let unitNote = '';
    if (/^-?\d+(\.\d+)?$/.test(raw)) {
      const n = Number(raw);
      if (Math.abs(n) >= 1e12) {
        d = new Date(n);
        unitNote = 'Detected milliseconds';
      } else {
        d = new Date(n * 1000);
        unitNote = 'Detected seconds';
      }
    } else if (raw) {
      d = new Date(raw);
      unitNote = 'Parsed date string';
    }
    if (!d || Number.isNaN(d.getTime())) {
      out.innerHTML = `<div class="muted" style="font-size:13px">Enter a valid Unix timestamp (s or ms) or ISO 8601 string.</div>`;
      return;
    }
    out.innerHTML = `
      <table class="data-table">
        <tbody>
          <tr><td class="muted">Detected</td><td class="mono">${unitNote}</td></tr>
          <tr><td class="muted">ISO 8601 (UTC)</td><td class="mono">${d.toISOString()}</td></tr>
          <tr><td class="muted">Local Time</td><td class="mono">${d.toLocaleString()}</td></tr>
          <tr><td class="muted">Unix Seconds</td><td class="mono">${Math.floor(d.getTime() / 1000)}</td></tr>
          <tr><td class="muted">Unix Milliseconds</td><td class="mono">${d.getTime()}</td></tr>
          <tr><td class="muted">Relative</td><td class="mono">${fmtRelative(d.getTime())}</td></tr>
        </tbody>
      </table>
    `;
  };

  const parseDate = () => {
    const val = document.getElementById('epDateIn').value;
    const out = document.getElementById('epDateOut');
    const d = new Date(val);
    if (!val || Number.isNaN(d.getTime())) {
      out.innerHTML = '';
      return;
    }
    const sec = Math.floor(d.getTime() / 1000);
    const ms = d.getTime();
    const iso = d.toISOString();
    out.innerHTML = `
      <table class="data-table">
        <tbody>
          <tr><td class="muted">Unix Seconds</td><td class="mono">${sec}</td><td style="text-align:right"><button class="btn btn-sm" data-epc="${sec}">${ICONS.copy}</button></td></tr>
          <tr><td class="muted">Unix ms</td><td class="mono">${ms}</td><td style="text-align:right"><button class="btn btn-sm" data-epc="${ms}">${ICONS.copy}</button></td></tr>
          <tr><td class="muted">ISO 8601</td><td class="mono">${iso}</td><td style="text-align:right"><button class="btn btn-sm" data-epc="${iso}">${ICONS.copy}</button></td></tr>
        </tbody>
      </table>
    `;
    out.querySelectorAll('[data-epc]').forEach((b) =>
      b.addEventListener('click', () => copyText(b.dataset.epc, ctx, 'Timestamp copied'))
    );
  };

  document.getElementById('epIn').addEventListener('input', parseInput);
  document.getElementById('btnEpNow').addEventListener('click', () => {
    document.getElementById('epIn').value = String(Math.floor(Date.now() / 1000));
    parseInput();
  });
  document.getElementById('epDateIn').addEventListener('input', parseDate);
  parseInput();
  parseDate();
}

// ============================================================================
// TAB 6: PC Diagnostics (/api/pc-tools/sysinfo)
// ============================================================================
function normalizeSysinfo(raw = {}) {
  const hostname = raw.hostname || raw.host || 'Unknown host';
  const osObj = typeof raw.os === 'object' && raw.os ? raw.os : {};
  const platform = raw.platform || osObj.platform || '';
  const release = raw.release || osObj.release || '';
  const arch = raw.arch || osObj.arch || '';
  const osType = raw.type || osObj.type || (typeof raw.os === 'string' ? raw.os : '');
  const osLabel = [osType || platform, release, arch].filter(Boolean).join(' · ') || 'Unknown OS';

  const uptimeSec = raw.uptimeSeconds ?? raw.uptime ?? osObj.uptime ?? 0;
  const uptimeLabel = raw.uptimeFormatted || fmtUptime(uptimeSec);

  const cpuObj = typeof raw.cpu === 'object' && raw.cpu ? raw.cpu : {};
  const cpusArr = Array.isArray(raw.cpus) ? raw.cpus : [];
  const cpuModel = raw.cpuModel || cpuObj.model || cpusArr[0]?.model || 'Unknown CPU';
  const cpuCores = raw.cpuCores ?? cpuObj.cores ?? cpuObj.count ?? (cpusArr.length || 0);
  const cpuSpeed = cpuObj.speedMHz ?? cpuObj.speed ?? cpusArr[0]?.speed ?? null;

  const mem = raw.memory || raw.ram || {};
  const memTotal = Number(mem.totalBytes ?? mem.total ?? raw.totalMem ?? 0);
  const memFree = Number(mem.freeBytes ?? mem.free ?? raw.freeMem ?? 0);
  const memUsed = Number(mem.usedBytes ?? mem.used ?? (memTotal > 0 ? Math.max(0, memTotal - memFree) : 0));
  const memPct = Number(mem.percentUsed ?? mem.usedPercent ?? (memTotal > 0 ? (memUsed / memTotal) * 100 : 0));

  // Normalize network interfaces (array or os.networkInterfaces() map)
  let netList = [];
  const netRaw = raw.network || raw.networkInterfaces || raw.interfaces;
  if (Array.isArray(netRaw)) {
    netList = netRaw.map((n) => ({
      name: n.name || n.iface || n.interface || 'eth',
      address: n.address || n.ipv4 || n.ip || '—',
      netmask: n.netmask || n.mask || '—',
      mac: n.mac || '—',
      family: n.family || 'IPv4',
      internal: Boolean(n.internal),
    }));
  } else if (netRaw && typeof netRaw === 'object') {
    for (const [name, addrs] of Object.entries(netRaw)) {
      for (const a of Array.isArray(addrs) ? addrs : []) {
        if (String(a.family) === 'IPv4' || a.family === 4) {
          netList.push({
            name,
            address: a.address || '—',
            netmask: a.netmask || '—',
            mac: a.mac || '—',
            family: 'IPv4',
            internal: Boolean(a.internal),
          });
        }
      }
    }
  }

  // Normalize disks
  const disksRaw = Array.isArray(raw.disks) ? raw.disks : Array.isArray(raw.drives) ? raw.drives : [];
  const disks = disksRaw.map((d) => {
    const total = Number(d.totalBytes ?? d.total ?? d.size ?? 0);
    const free = Number(d.freeBytes ?? d.free ?? d.availableBytes ?? d.available ?? 0);
    const used = Number(d.usedBytes ?? d.used ?? (total > 0 ? Math.max(0, total - free) : 0));
    const pct = Number(d.percentUsed ?? d.usedPercent ?? (total > 0 ? (used / total) * 100 : 0));
    return {
      mount: d.mount || d.mountpoint || d.drive || d.name || d.path || '—',
      fs: d.filesystem || d.fs || d.type || '—',
      total,
      used,
      free,
      pct,
    };
  });

  return {
    hostname,
    osLabel,
    nodeVersion: raw.nodeVersion || '',
    uptimeLabel,
    cpuModel,
    cpuCores,
    cpuSpeed,
    mem: { total: memTotal, used: memUsed, free: memFree, pct: Math.min(100, Math.max(0, memPct)) },
    netList,
    disks,
  };
}

function renderDiagnosticsTab(pane, ctx) {
  async function load() {
    pane.innerHTML = `<div class="loading-state">Querying local hardware diagnostics...</div>`;
    try {
      const raw = await ctx.api('/api/pc-tools/sysinfo');
      const info = normalizeSysinfo(raw);
      const fetchedAt = new Date().toLocaleTimeString();

      pane.innerHTML = `
        <div class="flex-between mb-2">
          <div class="muted mono" style="font-size:12px">Host telemetry &middot; Updated ${ctx.escapeHtml(fetchedAt)}</div>
          <button class="btn btn-sm" id="btnDiagRefresh">${ICONS.refresh}<span>Refresh</span></button>
        </div>

        <div class="home-stats-grid">
          <div class="card">
            <div class="stat-label">Hostname</div>
            <div class="stat-value" style="font-size:18px;word-break:break-word">${ctx.escapeHtml(info.hostname)}</div>
            <div class="stat-meta">${ctx.escapeHtml(info.osLabel)}</div>
          </div>
          <div class="card">
            <div class="stat-label">System Uptime</div>
            <div class="stat-value" style="font-size:20px">${ctx.escapeHtml(info.uptimeLabel)}</div>
            <div class="stat-meta">${info.nodeVersion ? `Node ${ctx.escapeHtml(info.nodeVersion)}` : 'Local runtime'}</div>
          </div>
          <div class="card">
            <div class="stat-label">Processor</div>
            <div class="stat-value" style="font-size:20px">${info.cpuCores || '—'} <span class="muted" style="font-size:13px;font-weight:500">cores</span></div>
            <div class="stat-meta" title="${ctx.escapeHtml(info.cpuModel)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ctx.escapeHtml(info.cpuModel)}</div>
          </div>
          <div class="card">
            <div class="stat-label">Memory (RAM)</div>
            <div class="stat-value" style="font-size:20px">${info.mem.pct.toFixed(1)}%</div>
            <div class="stat-meta mono">${fmtBytes(info.mem.used)} / ${fmtBytes(info.mem.total)}</div>
          </div>
        </div>

        <div class="card mb-2">
          <div class="flex-between mb-2">
            <div>
              <div class="stat-label">RAM Utilization</div>
              <div class="mono" style="font-size:13.5px;margin-top:2px">
                Used <strong>${fmtBytes(info.mem.used)}</strong> &middot; Free <strong>${fmtBytes(info.mem.free)}</strong> &middot; Total <strong>${fmtBytes(info.mem.total)}</strong>
              </div>
            </div>
            <span class="badge ${info.mem.pct > 85 ? 'badge-critical' : info.mem.pct > 70 ? 'badge-high' : 'badge-low'}">${info.mem.pct.toFixed(1)}% used</span>
          </div>
          <div class="budget-bar">
            <div class="budget-fill ${info.mem.pct > 85 ? 'over' : ''}" style="width:${info.mem.pct.toFixed(1)}%"></div>
          </div>
        </div>

        <div class="card mb-2">
          <h3 style="margin:0 0 10px;font-size:15px;font-weight:600">Local Disk Drives</h3>
          ${
            info.disks.length
              ? `
            <table class="data-table">
              <thead>
                <tr>
                  <th>Drive / Mount</th>
                  <th>Filesystem</th>
                  <th>Used</th>
                  <th>Free</th>
                  <th>Total</th>
                  <th style="width:210px">Capacity</th>
                </tr>
              </thead>
              <tbody>
                ${info.disks
                  .map(
                    (d) => `
                  <tr>
                    <td class="mono"><strong>${ctx.escapeHtml(d.mount)}</strong></td>
                    <td class="mono muted">${ctx.escapeHtml(d.fs)}</td>
                    <td class="mono">${fmtBytes(d.used)}</td>
                    <td class="mono">${fmtBytes(d.free)}</td>
                    <td class="mono">${fmtBytes(d.total)}</td>
                    <td>
                      <div class="flex-row" style="gap:8px;flex-wrap:nowrap">
                        <div class="budget-bar" style="flex:1">
                          <div class="budget-fill ${d.pct > 85 ? 'over' : ''}" style="width:${Math.min(100, d.pct).toFixed(1)}%"></div>
                        </div>
                        <span class="mono muted" style="width:42px;text-align:right;font-size:12px">${d.pct.toFixed(0)}%</span>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
              : `<div class="muted" style="font-size:13px">No local disk drive telemetry returned by host.</div>`
          }
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px;font-size:15px;font-weight:600">Local Network Interfaces</h3>
          ${
            info.netList.length
              ? `
            <table class="data-table">
              <thead><tr><th>Interface</th><th>IPv4 Address</th><th>Netmask</th><th>MAC Address</th><th>Scope</th></tr></thead>
              <tbody>
                ${info.netList
                  .map(
                    (n) => `
                  <tr>
                    <td><strong>${ctx.escapeHtml(n.name)}</strong></td>
                    <td class="mono">${ctx.escapeHtml(n.address)}</td>
                    <td class="mono muted">${ctx.escapeHtml(n.netmask)}</td>
                    <td class="mono muted">${ctx.escapeHtml(n.mac)}</td>
                    <td><span class="badge ${n.internal ? 'badge-high' : 'badge-low'}">${n.internal ? 'Loopback' : 'LAN'}</span></td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
              : `<div class="muted" style="font-size:13px">No active network interfaces detected.</div>`
          }
        </div>
      `;

      document.getElementById('btnDiagRefresh').addEventListener('click', load);
    } catch (err) {
      pane.innerHTML = `
        <div class="callout-warn">
          <div class="flex-between">
            <div>
              <strong>Diagnostics endpoint unavailable</strong>
              <div class="muted" style="font-size:13px;margin-top:2px">Could not fetch <code>/api/pc-tools/sysinfo</code> (${ctx.escapeHtml(err.message)}).</div>
            </div>
            <button class="btn btn-sm" id="btnDiagRetry">${ICONS.refresh}<span>Retry</span></button>
          </div>
        </div>
      `;
      document.getElementById('btnDiagRetry')?.addEventListener('click', load);
    }
  }

  load();
}
