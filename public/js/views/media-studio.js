const SVG_ATTR =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

const ICONS = {
  scissors: `<svg ${SVG_ATTR} width="15" height="15"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
  frameCut: `<svg ${SVG_ATTR} width="15" height="15"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/><line x1="2" y1="9" x2="7" y2="9"/><line x1="2" y1="15" x2="7" y2="15"/><line x1="17" y1="9" x2="22" y2="9"/><line x1="17" y1="15" x2="22" y2="15"/></svg>`,
  compress: `<svg ${SVG_ATTR} width="15" height="15"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  audio: `<svg ${SVG_ATTR} width="15" height="15"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  gif: `<svg ${SVG_ATTR} width="15" height="15"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 12h2v2H6v-4h3"/><path d="M12 10v4"/><path d="M15 14v-4h3m-3 2h2"/></svg>`,
  camera: `<svg ${SVG_ATTR} width="15" height="15"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  upload: `<svg ${SVG_ATTR} width="22" height="22"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  folder: `<svg ${SVG_ATTR} width="15" height="15"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  check: `<svg ${SVG_ATTR} width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>`,
  alert: `<svg ${SVG_ATTR} width="14" height="14"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  play: `<svg ${SVG_ATTR} width="14" height="14"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  download: `<svg ${SVG_ATTR} width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  reset: `<svg ${SVG_ATTR} width="14" height="14"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`,
  markIn: `<svg ${SVG_ATTR} width="14" height="14"><path d="M9 4H5v16h4"/><line x1="19" y1="12" x2="10" y2="12"/><polyline points="14 8 10 12 14 16"/></svg>`,
  markOut: `<svg ${SVG_ATTR} width="14" height="14"><path d="M15 4h4v16h-4"/><line x1="5" y1="12" x2="14" y2="12"/><polyline points="10 8 14 12 10 16"/></svg>`,
};

const MODES = [
  {
    id: 'cut-lossless',
    label: 'Lossless Cut',
    desc: 'Instant stream copy',
    action: 'Run Lossless Cut',
    icon: ICONS.scissors,
  },
  {
    id: 'cut-accurate',
    label: 'Frame-Accurate Cut',
    desc: 'Exact H.264/AAC trim',
    action: 'Render Accurate Cut',
    icon: ICONS.frameCut,
  },
  {
    id: 'compress',
    label: 'Compress / Resize',
    desc: 'Reduce size & height',
    action: 'Compress Video',
    icon: ICONS.compress,
  },
  {
    id: 'audio',
    label: 'Extract Audio',
    desc: 'MP3, M4A, WAV, Copy',
    action: 'Extract Audio Track',
    icon: ICONS.audio,
  },
  {
    id: 'gif',
    label: 'Make GIF',
    desc: 'Palette Lanczos clip',
    action: 'Generate GIF',
    icon: ICONS.gif,
  },
  {
    id: 'frame',
    label: 'Grab Frame',
    desc: 'Still PNG or JPG',
    action: 'Capture Still Frame',
    icon: ICONS.camera,
  },
];

function injectStyles() {
  if (document.getElementById('ot-media-studio-css')) return;
  const style = document.createElement('style');
  style.id = 'ot-media-studio-css';
  style.textContent = `
    .ms-workspace {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(320px, 1fr);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 1020px) {
      .ms-workspace { grid-template-columns: 1fr; }
    }
    .ms-stage {
      background: #0d0e10;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      overflow: hidden;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 240px;
    }
    .ms-stage video {
      width: 100%;
      max-height: 410px;
      display: block;
      background: #0d0e10;
    }
    .ms-meta-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 14px;
      padding: 8px 12px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      font-size: 12px;
      margin-bottom: 12px;
    }
    .ms-meta-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--text-muted);
    }
    .ms-meta-item strong {
      color: var(--text);
      font-weight: 600;
    }

    /* NLE Visual Timeline */
    .ms-timeline-wrap {
      margin-top: 14px;
      padding: 12px 14px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
    }
    .ms-ruler {
      display: flex;
      justify-content: space-between;
      font-size: 10.5px;
      color: var(--text-muted);
      margin-bottom: 6px;
      user-select: none;
    }
    .ms-track-box {
      position: relative;
      height: 36px;
      cursor: pointer;
      user-select: none;
    }
    .ms-track-rail {
      position: absolute;
      left: 0;
      right: 0;
      top: 10px;
      height: 16px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: 3px;
      overflow: hidden;
    }
    .ms-track-selection {
      position: absolute;
      top: 0;
      bottom: 0;
      background: var(--accent-soft);
      border-color: var(--border-strong);
      border-right: 2px solid var(--accent);
      pointer-events: none;
    }
    .ms-playhead {
      position: absolute;
      top: 4px;
      bottom: 4px;
      width: 2px;
      background: var(--danger);
      transform: translateX(-1px);
      pointer-events: none;
      z-index: 4;
    }
    .ms-playhead::before {
      content: "";
      position: absolute;
      top: -2px;
      left: -3px;
      width: 8px;
      height: 5px;
      background: var(--danger);
      border-radius: 1px;
    }
    .ms-dual-range {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      width: 100%;
      height: 36px;
      margin: 0;
      background: transparent;
      -webkit-appearance: none;
      appearance: none;
      pointer-events: none;
      z-index: 5;
    }
    .ms-dual-range::-webkit-slider-runnable-track {
      height: 36px;
      background: transparent;
    }
    .ms-dual-range::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      pointer-events: auto;
      width: 11px;
      height: 26px;
      margin-top: 5px;
      background: var(--accent);
      border: 1px solid var(--surface);
      border-radius: 2px;
      cursor: ew-resize;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    }
    .ms-dual-range::-moz-range-track {
      height: 36px;
      background: transparent;
      border: none;
    }
    .ms-dual-range::-moz-range-thumb {
      pointer-events: auto;
      width: 11px;
      height: 26px;
      background: var(--accent);
      border: 1px solid var(--surface);
      border-radius: 2px;
      cursor: ew-resize;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    }
    .ms-tc-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      margin-top: 10px;
    }
    @media (max-width: 600px) {
      .ms-tc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .ms-tc-cell {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 6px 8px;
    }
    .ms-tc-label {
      font-size: 10.5px;
      font-size: 12px;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    .ms-tc-input {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--text);
      font-family: var(--font-mono);
      font-size: 13px;
      font-weight: 600;
      padding: 0;
      outline: none;
      font-variant-numeric: tabular-nums;
    }
    .ms-tc-static {
      font-family: var(--font-mono);
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }

    /* Mode Selector Grid */
    .ms-mode-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 14px;
    }
    .ms-mode-btn {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      padding: 9px 10px;
      text-align: left;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      color: var(--text);
      cursor: pointer;
      transition: border-color 0.12s ease, background 0.12s ease;
    }
    .ms-mode-btn:hover {
      border-color: var(--border-strong);
      background: var(--surface-alt);
    }
    .ms-mode-btn.active {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .ms-mode-icon {
      color: var(--text-muted);
      margin-top: 1px;
      flex-shrink: 0;
    }
    .ms-mode-btn.active .ms-mode-icon {
      color: var(--accent);
    }
    .ms-mode-title {
      font-size: 12.5px;
      font-weight: 600;
      line-height: 1.25;
    }
    .ms-mode-desc {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 2px;
      line-height: 1.3;
    }

    .ms-field {
      margin-bottom: 12px;
    }
    .ms-field label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 5px;
    }
    .ms-check-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text);
      cursor: pointer;
      user-select: none;
    }
    .ms-check-label input[type="checkbox"] {
      accent-color: var(--accent);
      width: 15px;
      height: 15px;
      margin: 0;
    }
    .ms-range-slider {
      width: 100%;
      accent-color: var(--accent);
      cursor: pointer;
    }
    .ms-result-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin: 10px 0 12px;
    }
    .ms-result-stat {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 10px;
    }
    .ms-result-preview {
      margin-bottom: 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: #0d0e10;
    }
    .ms-result-preview video,
    .ms-result-preview img {
      display: block;
      width: 100%;
      max-height: 220px;
      object-fit: contain;
    }
    .ms-result-preview audio {
      display: block;
      width: 100%;
      background: var(--surface-alt);
      padding: 6px;
    }
    .ms-cmd-details {
      margin-top: 10px;
      font-size: 12px;
      color: var(--text-muted);
    }
    .ms-cmd-details summary {
      cursor: pointer;
      user-select: none;
    }
    .ms-cmd-code {
      margin-top: 6px;
      padding: 8px 10px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      font-family: var(--font-mono);
      font-size: 11px;
      word-break: break-all;
      color: var(--text);
    }
  `;
  document.head.appendChild(style);
}

function fmtBytes(bytes) {
  const n = Number(bytes || 0);
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} GB`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} MB`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)} KB`;
  return `${n} B`;
}

function fmtTimecode(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  const pad = (v) => String(v).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(whole)}.${tenths}`;
  return `${pad(mins)}:${pad(whole)}.${tenths}`;
}

function parseTimecode(raw) {
  const str = String(raw || '').trim();
  if (!str) return null;
  if (/^\d+(\.\d+)?$/.test(str)) {
    return Number(str);
  }
  const parts = str.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function formatSourceLabel(source) {
  if (source === 'bundled-br-cached' || source === 'bundled-gz-cached') return 'Bundled';
  if (source === 'bundled-binary') return 'Bundled';
  if (source === 'system-path') return 'System';
  return 'Native';
}

const VALID_MODES = new Set(['cut-lossless', 'cut-accurate', 'compress', 'audio', 'gif', 'frame']);

export async function renderMediaStudio(ctx) {
  injectStyles();

  const initialMode = VALID_MODES.has(ctx.param?.mode) ? ctx.param.mode : 'cut-lossless';
  const state = {
    engine: null,
    sourceTab: 'upload', // 'upload' | 'local'
    media: null, // { fileId?, localPath?, name, size, durationSec, width, height, videoCodec, audioCodec, fps, bitrateKbps, previewUrl }
    inSec: 0,
    outSec: 0,
    currentSec: 0,
    mode: initialMode,
    crf: 24,
    maxHeight: 720,
    mute: false,
    useTrim: true,
    audioFormat: 'mp3',
    gifWidth: 480,
    gifFps: 12,
    frameFormat: 'png',
    processing: false,
    result: null,
    error: null,
    uploading: false,
    uploadXhr: null,
    elapsedTimer: null,
    previewStopAt: null,
    localPathInput: '',
  };

  try {
    state.engine = await ctx.api('/api/pc-tools/status');
  } catch (err) {
    state.engine = { ffmpegAvailable: false, error: err.message };
  }

  function clearTimers() {
    if (state.elapsedTimer) {
      clearInterval(state.elapsedTimer);
      state.elapsedTimer = null;
    }
  }

  function abortUpload() {
    if (state.uploadXhr) {
      try {
        state.uploadXhr.abort();
      } catch {
        // ignore
      }
      state.uploadXhr = null;
      state.uploading = false;
    }
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function getDuration() {
    const videoEl = document.getElementById('msVideo');
    if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      return videoEl.duration;
    }
    return state.media?.durationSec || 0;
  }

  function syncTimelineVisuals() {
    const dur = getDuration();
    const inPct = dur > 0 ? clamp((state.inSec / dur) * 100, 0, 100) : 0;
    const outPct = dur > 0 ? clamp((state.outSec / dur) * 100, 0, 100) : 100;
    const curPct = dur > 0 ? clamp((state.currentSec / dur) * 100, 0, 100) : 0;

    const selEl = document.getElementById('msTrackSelection');
    if (selEl) {
      selEl.style.left = `${inPct}%`;
      selEl.style.width = `${Math.max(0.2, outPct - inPct)}%`;
    }
    const playheadEl = document.getElementById('msPlayhead');
    if (playheadEl) {
      playheadEl.style.left = `${curPct}%`;
    }
    const inRange = document.getElementById('msInRange');
    const outRange = document.getElementById('msOutRange');
    if (inRange && document.activeElement !== inRange) inRange.value = String(state.inSec);
    if (outRange && document.activeElement !== outRange) outRange.value = String(state.outSec);

    const inInput = document.getElementById('msInInput');
    const outInput = document.getElementById('msOutInput');
    if (inInput && document.activeElement !== inInput) inInput.value = fmtTimecode(state.inSec);
    if (outInput && document.activeElement !== outInput) outInput.value = fmtTimecode(state.outSec);

    const curEl = document.getElementById('msCurrentTc');
    if (curEl) curEl.textContent = fmtTimecode(state.currentSec);

    const selDurEl = document.getElementById('msSelectionDur');
    if (selDurEl) selDurEl.textContent = fmtTimecode(Math.max(0, state.outSec - state.inSec));

    const frameTsEl = document.getElementById('msFrameTsReadout');
    if (frameTsEl) frameTsEl.textContent = fmtTimecode(state.currentSec);

    const gifWarn = document.getElementById('msGifWarn');
    if (gifWarn) {
      const selDur = Math.max(0, state.outSec - state.inSec);
      gifWarn.classList.toggle('hidden', selDur <= 20);
    }
  }

  function seekTo(sec) {
    const dur = getDuration();
    const target = clamp(sec, 0, dur || 0);
    state.currentSec = target;
    const videoEl = document.getElementById('msVideo');
    if (videoEl && Number.isFinite(videoEl.duration)) {
      videoEl.currentTime = target;
    }
    syncTimelineVisuals();
  }

  function setMedia(data) {
    state.media = data;
    state.inSec = 0;
    state.outSec = data.durationSec || 0;
    state.currentSec = 0;
    state.result = null;
    state.error = null;
    state.previewStopAt = null;
    render();
  }

  function uploadMediaFile(file) {
    if (!file) return;
    if (!state.engine?.ffmpegAvailable) {
      ctx.toast('FFmpeg engine is unavailable');
      return;
    }
    abortUpload();
    state.uploading = true;
    state.error = null;
    state.result = null;
    renderSourceCard();

    const xhr = new XMLHttpRequest();
    state.uploadXhr = xhr;
    xhr.open('POST', '/api/pc-tools/media/upload');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');

    xhr.upload.onprogress = (ev) => {
      if (!ev.lengthComputable) return;
      const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
      const fill = document.getElementById('msUploadFill');
      const label = document.getElementById('msUploadStatus');
      if (fill) fill.style.width = `${pct}%`;
      if (label) {
        label.textContent =
          pct >= 100
            ? `Probing streams with FFmpeg (${fmtBytes(ev.total)})...`
            : `Streaming to local temp: ${fmtBytes(ev.loaded)} / ${fmtBytes(ev.total)} (${pct}%)`;
      }
    };

    xhr.onload = () => {
      state.uploading = false;
      state.uploadXhr = null;
      let payload = {};
      try {
        payload = JSON.parse(xhr.responseText || '{}');
      } catch {
        payload = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        ctx.toast(`Loaded ${payload.name}`);
        setMedia(payload);
      } else {
        state.error = payload.error || `Upload failed (HTTP ${xhr.status})`;
        render();
      }
    };

    xhr.onerror = () => {
      state.uploading = false;
      state.uploadXhr = null;
      state.error = 'Network error while streaming file to local server';
      render();
    };

    xhr.onabort = () => {
      state.uploading = false;
      state.uploadXhr = null;
      render();
    };

    xhr.send(file);
  }

  async function probeLocalPath() {
    const input = document.getElementById('msLocalPathInput');
    const raw = (input ? input.value : state.localPathInput).trim();
    state.localPathInput = raw;
    if (!raw) {
      ctx.toast('Enter a local file path first');
      return;
    }
    const btn = document.getElementById('msBtnProbeLocal');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Probing...';
    }
    state.error = null;
    try {
      const data = await ctx.api('/api/pc-tools/media/probe-local', {
        method: 'POST',
        body: JSON.stringify({ localPath: raw }),
      });
      ctx.toast(`Loaded local file (${fmtBytes(data.size)})`);
      setMedia(data);
    } catch (err) {
      state.error = err.message || 'Could not read local file';
      render();
    }
  }

  async function runProcess() {
    if (!state.media || state.processing) return;
    if (!state.engine?.ffmpegAvailable) {
      ctx.toast('FFmpeg engine is unavailable');
      return;
    }

    state.processing = true;
    state.error = null;
    state.result = null;
    const startedAt = Date.now();

    const btn = document.getElementById('msBtnProcess');
    const timerEl = document.getElementById('msElapsedLive');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Processing with FFmpeg...';
    }
    if (timerEl) {
      timerEl.classList.remove('hidden');
      timerEl.textContent = '0.0s';
    }

    clearTimers();
    state.elapsedTimer = setInterval(() => {
      const el = document.getElementById('msElapsedLive');
      if (el) el.textContent = `${((Date.now() - startedAt) / 1000).toFixed(1)}s`;
    }, 100);

    try {
      const dur = getDuration();
      const hasCustomEnd = state.outSec > 0 && (dur === 0 || state.outSec < dur - 0.05);
      const body = {
        mode: state.mode,
        fileId: state.media.fileId || undefined,
        localPath: state.media.localPath || undefined,
        startSec: state.inSec,
        endSec: hasCustomEnd ? state.outSec : dur > 0 ? dur : null,
        timestampSec: state.currentSec,
        crf: state.crf,
        maxHeight: state.maxHeight,
        mute: state.mute,
        useTrim: state.useTrim,
        audioFormat: state.audioFormat,
        gifWidth: state.gifWidth,
        gifFps: state.gifFps,
        frameFormat: state.frameFormat,
      };

      const res = await ctx.api('/api/pc-tools/media/process', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      state.result = res;
      ctx.toast(`Finished in ${(res.elapsedMs / 1000).toFixed(2)}s`);
    } catch (err) {
      state.error = err.message || 'FFmpeg processing failed';
    } finally {
      clearTimers();
      state.processing = false;
      renderRightPanel();
    }
  }

  function renderSourceCard() {
    const slot = document.getElementById('msLeftPanel');
    if (!slot) return;

    if (state.media) {
      renderPlayerPanel(slot);
      return;
    }

    if (state.sourceTab === 'upload') {
      slot.innerHTML = `
        <div class="card">
          <div class="flex-between mb-2">
            <h3 style="margin:0;font-size:14px;font-weight:600">Load video or audio</h3>
          </div>

          ${
            state.uploading
              ? `
            <div style="padding:20px 0">
              <div class="flex-between mb-2">
                <span id="msUploadStatus" class="mono" style="font-size:12.5px">Streaming file...</span>
                <button class="btn btn-sm btn-danger" id="msBtnCancelUpload">Cancel</button>
              </div>
              <div class="progress-bar" style="height:8px">
                <div class="progress-fill" id="msUploadFill" style="width:2%"></div>
              </div>
            </div>`
              : `
            <div class="dropzone" id="msDropzone" tabindex="0" role="button" aria-label="Drop video file or click to browse">
              <div style="margin-bottom:8px;color:var(--text)">${ICONS.upload}</div>
              <div style="font-size:14px;font-weight:600;color:var(--text)">Drop a video file here or click to browse</div>
              <div class="muted mt-1" style="font-size:12px">MP4, MOV, MKV, WebM, AVI, MP3, WAV &middot; Up to 1.5 GB</div>
              <input type="file" id="msFileInput" class="hidden" accept="video/*,audio/*,.mkv,.mov,.mp4,.webm,.avi,.ts,.m4v" />
            </div>`
          }

          <div class="callout-info mt-2" style="margin-bottom:0">
            Working with huge 4K recordings (&gt;1.5 GB)? Switch to <strong>Direct Local Path</strong> above to cut files directly on disk with zero copy overhead.
          </div>
        </div>
      `;

      if (state.uploading) {
        document.getElementById('msBtnCancelUpload')?.addEventListener('click', abortUpload);
      } else {
        const dz = document.getElementById('msDropzone');
        const fi = document.getElementById('msFileInput');
        dz?.addEventListener('click', () => fi?.click());
        dz?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fi?.click();
          }
        });
        fi?.addEventListener('change', () => {
          if (fi.files?.[0]) uploadMediaFile(fi.files[0]);
        });
        dz?.addEventListener('dragover', (e) => {
          e.preventDefault();
          dz.classList.add('drag-over');
        });
        dz?.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
        dz?.addEventListener('drop', (e) => {
          e.preventDefault();
          dz.classList.remove('drag-over');
          if (e.dataTransfer?.files?.[0]) uploadMediaFile(e.dataTransfer.files[0]);
        });
      }
      return;
    }

    // Direct Local Path tab
    slot.innerHTML = `
      <div class="card">
        <div class="flex-between mb-2">
          <h3 style="margin:0;font-size:14px;font-weight:600">Direct local disk path</h3>
        </div>

        <div class="ms-field">
          <label for="msLocalPathInput">Absolute File Path</label>
          <div class="flex-row" style="flex-wrap:nowrap">
            <input
              type="text"
              id="msLocalPathInput"
              class="input mono"
              placeholder="C:\\Users\\you\\Videos\\recording.mp4"
              value="${ctx.escapeHtml(state.localPathInput)}"
            />
            <button class="btn btn-primary" id="msBtnProbeLocal" style="flex-shrink:0">
              ${ICONS.folder}
              <span>Load File</span>
            </button>
          </div>
        </div>

        <div class="callout-info" style="margin-bottom:0">
          On Windows, press <kbd class="kbd-hint">Shift</kbd> + Right-click on any video in File Explorer and choose <strong>Copy as path</strong>, then paste it directly above (quotes are stripped automatically).
        </div>
      </div>
    `;

    const input = document.getElementById('msLocalPathInput');
    input?.addEventListener('input', () => {
      state.localPathInput = input.value;
    });
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') probeLocalPath();
    });
    document.getElementById('msBtnProbeLocal')?.addEventListener('click', probeLocalPath);
  }

  function renderPlayerPanel(slot) {
    const m = state.media;
    const dur = m.durationSec || 0;
    const resStr = m.width && m.height ? `${m.width}x${m.height}` : 'Audio / Unknown';
    const codecsStr = [m.videoCodec, m.audioCodec].filter(Boolean).join(' / ') || '—';

    slot.innerHTML = `
      <div class="card">
        <div class="flex-between mb-2">
          <div style="min-width:0">
            <div style="font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${ctx.escapeHtml(m.name)}">
              ${ctx.escapeHtml(m.name)}
            </div>
            <div class="muted mono" style="font-size:11.5px;margin-top:2px">
              ${m.localPath ? `Direct disk: ${ctx.escapeHtml(m.localPath)}` : 'Buffered in local temp directory'}
            </div>
          </div>
          <button class="btn btn-sm" id="msBtnChangeFile">Change File</button>
        </div>

        <div class="ms-meta-strip mono">
          <span class="ms-meta-item">Res <strong>${ctx.escapeHtml(resStr)}</strong></span>
          <span class="ms-meta-item">Codec <strong>${ctx.escapeHtml(codecsStr)}</strong></span>
          ${m.fps ? `<span class="ms-meta-item">FPS <strong>${m.fps}</strong></span>` : ''}
          ${m.bitrateKbps ? `<span class="ms-meta-item">Bitrate <strong>${m.bitrateKbps} kb/s</strong></span>` : ''}
          <span class="ms-meta-item">Size <strong>${fmtBytes(m.size)}</strong></span>
          <span class="ms-meta-item">Dur <strong>${fmtTimecode(dur)}</strong></span>
        </div>

        <div class="ms-stage">
          <video id="msVideo" src="${ctx.escapeHtml(m.previewUrl)}" controls preload="metadata"></video>
        </div>
        <div id="msPlayerNotice" class="callout-info mt-1 hidden" style="margin-bottom:0;font-size:12.5px">
          Browser preview cannot decode this container/codec natively, but FFmpeg can still trim, convert, and extract it using the timeline controls below.
        </div>

        <div class="ms-timeline-wrap">
          <div class="ms-ruler mono" id="msRuler">
            <span>${fmtTimecode(0)}</span>
            <span>${fmtTimecode(dur * 0.25)}</span>
            <span>${fmtTimecode(dur * 0.5)}</span>
            <span>${fmtTimecode(dur * 0.75)}</span>
            <span>${fmtTimecode(dur)}</span>
          </div>

          <div class="ms-track-box" id="msTrackBox" title="Click track to seek playhead; drag handles to adjust In / Out">
            <div class="ms-track-rail">
              <div class="ms-track-selection" id="msTrackSelection"></div>
            </div>
            <div class="ms-playhead" id="msPlayhead"></div>
            <input type="range" id="msInRange" class="ms-dual-range" min="0" max="${dur || 100}" step="0.05" value="${state.inSec}" aria-label="Trim start time" />
            <input type="range" id="msOutRange" class="ms-dual-range" min="0" max="${dur || 100}" step="0.05" value="${state.outSec}" aria-label="Trim end time" />
          </div>

          <div class="ms-tc-grid">
            <div class="ms-tc-cell">
              <div class="ms-tc-label">In Point</div>
              <input type="text" id="msInInput" class="ms-tc-input" value="${fmtTimecode(state.inSec)}" aria-label="In point timecode" />
            </div>
            <div class="ms-tc-cell">
              <div class="ms-tc-label">Playhead</div>
              <div class="ms-tc-static" id="msCurrentTc">${fmtTimecode(state.currentSec)}</div>
            </div>
            <div class="ms-tc-cell">
              <div class="ms-tc-label">Out Point</div>
              <input type="text" id="msOutInput" class="ms-tc-input" value="${fmtTimecode(state.outSec)}" aria-label="Out point timecode" />
            </div>
            <div class="ms-tc-cell">
              <div class="ms-tc-label">Selection</div>
              <div class="ms-tc-static" id="msSelectionDur">${fmtTimecode(Math.max(0, state.outSec - state.inSec))}</div>
            </div>
          </div>

          <div class="flex-between mt-1" style="gap:8px">
            <div class="flex-row">
              <button class="btn btn-sm" id="msBtnSetIn" title="Set In to current playhead (Shortcut: I)">
                ${ICONS.markIn} <span>Set In</span> <kbd class="kbd-hint">I</kbd>
              </button>
              <button class="btn btn-sm" id="msBtnSetOut" title="Set Out to current playhead (Shortcut: O)">
                ${ICONS.markOut} <span>Set Out</span> <kbd class="kbd-hint">O</kbd>
              </button>
              <button class="btn btn-sm" id="msBtnPreviewRange">
                ${ICONS.play} <span>Preview Selection</span>
              </button>
              <button class="btn btn-sm" id="msBtnResetRange" title="Reset In and Out to full duration">
                ${ICONS.reset} <span>Reset</span>
              </button>
            </div>
          </div>

          <div class="flex-row mt-1" style="gap:5px">
            <span class="muted" style="font-size:11.5px;margin-right:4px">Nudge:</span>
            ${[-5, -1, -0.1, 0.1, 1, 5]
              .map(
                (delta) =>
                  `<button class="btn btn-sm mono" data-nudge="${delta}">${delta > 0 ? `+${delta}` : delta}s</button>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    const videoEl = document.getElementById('msVideo');
    const inRange = document.getElementById('msInRange');
    const outRange = document.getElementById('msOutRange');
    const inInput = document.getElementById('msInInput');
    const outInput = document.getElementById('msOutInput');
    const trackBox = document.getElementById('msTrackBox');

    videoEl.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        const d = videoEl.duration;
        if (!state.media.durationSec || Math.abs(state.media.durationSec - d) > 0.25) {
          state.media.durationSec = Number(d.toFixed(3));
        }
        inRange.max = String(d);
        outRange.max = String(d);
        if (state.outSec === 0 || state.outSec > d) {
          state.outSec = d;
        }
        const ruler = document.getElementById('msRuler');
        if (ruler) {
          ruler.innerHTML = [0, 0.25, 0.5, 0.75, 1]
            .map((f) => `<span>${fmtTimecode(d * f)}</span>`)
            .join('');
        }
        syncTimelineVisuals();
      }
    });

    videoEl.addEventListener('error', () => {
      document.getElementById('msPlayerNotice')?.classList.remove('hidden');
    });

    videoEl.addEventListener('timeupdate', () => {
      state.currentSec = videoEl.currentTime || 0;
      if (state.previewStopAt !== null && state.currentSec >= state.previewStopAt) {
        videoEl.pause();
        state.previewStopAt = null;
      }
      syncTimelineVisuals();
    });

    trackBox.addEventListener('click', (e) => {
      if (e.target === inRange || e.target === outRange) return;
      const rect = trackBox.getBoundingClientRect();
      const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      seekTo(ratio * getDuration());
    });

    inRange.addEventListener('input', () => {
      const val = Number(inRange.value);
      state.inSec = Math.min(val, Math.max(0, state.outSec - 0.1));
      seekTo(state.inSec);
    });

    outRange.addEventListener('input', () => {
      const val = Number(outRange.value);
      state.outSec = Math.max(val, Math.min(getDuration(), state.inSec + 0.1));
      seekTo(state.outSec);
    });

    inInput.addEventListener('change', () => {
      const parsed = parseTimecode(inInput.value);
      if (parsed !== null) {
        state.inSec = clamp(parsed, 0, Math.max(0, state.outSec - 0.05));
        seekTo(state.inSec);
      } else {
        syncTimelineVisuals();
      }
    });

    outInput.addEventListener('change', () => {
      const parsed = parseTimecode(outInput.value);
      const dur = getDuration();
      if (parsed !== null) {
        state.outSec = clamp(parsed, state.inSec + 0.05, dur || parsed);
        seekTo(state.outSec);
      } else {
        syncTimelineVisuals();
      }
    });

    document.getElementById('msBtnSetIn')?.addEventListener('click', () => {
      state.inSec = clamp(state.currentSec, 0, Math.max(0, state.outSec - 0.05));
      syncTimelineVisuals();
    });

    document.getElementById('msBtnSetOut')?.addEventListener('click', () => {
      const dur = getDuration();
      state.outSec = clamp(state.currentSec, state.inSec + 0.05, dur || state.currentSec);
      syncTimelineVisuals();
    });

    document.getElementById('msBtnPreviewRange')?.addEventListener('click', () => {
      state.previewStopAt = state.outSec;
      seekTo(state.inSec);
      videoEl.play().catch(() => {});
    });

    document.getElementById('msBtnResetRange')?.addEventListener('click', () => {
      state.inSec = 0;
      state.outSec = getDuration();
      state.previewStopAt = null;
      syncTimelineVisuals();
    });

    slot.querySelectorAll('[data-nudge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.nudge);
        seekTo(state.currentSec + delta);
      });
    });

    document.getElementById('msBtnChangeFile')?.addEventListener('click', () => {
      state.media = null;
      state.result = null;
      state.error = null;
      state.previewStopAt = null;
      render();
    });

    syncTimelineVisuals();
  }

  function renderModeControlsHtml() {
    if (state.mode === 'cut-lossless') {
      return `
        <div class="callout-info" style="font-size:12.5px">
          Copies video &amp; audio bitstreams directly with zero re-encoding. Completes in milliseconds; cut points snap to the nearest keyframe.
        </div>
        <div class="ms-field">
          <label class="ms-check-label">
            <input type="checkbox" id="msMute" ${state.mute ? 'checked' : ''} />
            <span>Mute / strip audio track</span>
          </label>
        </div>
      `;
    }

    if (state.mode === 'cut-accurate') {
      return `
        <div class="ms-field">
          <label for="msCrf">
            <span>H.264 Quality (CRF)</span>
            <span class="mono muted" id="msCrfVal">${state.crf} ${state.crf <= 20 ? '(High)' : state.crf <= 25 ? '(Balanced)' : '(Compact)'}</span>
          </label>
          <input type="range" id="msCrf" class="ms-range-slider" min="16" max="30" step="1" value="${state.crf}" />
        </div>
        <div class="ms-field">
          <label class="ms-check-label">
            <input type="checkbox" id="msMute" ${state.mute ? 'checked' : ''} />
            <span>Mute / strip audio track</span>
          </label>
        </div>
      `;
    }

    if (state.mode === 'compress') {
      return `
        <div class="ms-field">
          <label for="msMaxHeight"><span>Target Height (Aspect Preserved)</span></label>
          <select id="msMaxHeight" class="select">
            <option value="0" ${state.maxHeight === 0 ? 'selected' : ''}>Original Resolution</option>
            <option value="1080" ${state.maxHeight === 1080 ? 'selected' : ''}>1080p Full HD</option>
            <option value="720" ${state.maxHeight === 720 ? 'selected' : ''}>720p HD (Recommended)</option>
            <option value="480" ${state.maxHeight === 480 ? 'selected' : ''}>480p Compact</option>
            <option value="360" ${state.maxHeight === 360 ? 'selected' : ''}>360p Ultra-Small</option>
          </select>
        </div>
        <div class="ms-field">
          <label for="msCrf">
            <span>Compression Level (CRF)</span>
            <span class="mono muted" id="msCrfVal">${state.crf} ${state.crf <= 23 ? '(Sharp)' : state.crf <= 27 ? '(Balanced)' : '(Aggressive)'}</span>
          </label>
          <input type="range" id="msCrf" class="ms-range-slider" min="20" max="32" step="1" value="${state.crf}" />
        </div>
        <div class="ms-field">
          <label class="ms-check-label">
            <input type="checkbox" id="msUseTrim" ${state.useTrim ? 'checked' : ''} />
            <span>Apply In / Out trim range</span>
          </label>
        </div>
        <div class="ms-field">
          <label class="ms-check-label">
            <input type="checkbox" id="msMute" ${state.mute ? 'checked' : ''} />
            <span>Mute / strip audio track</span>
          </label>
        </div>
      `;
    }

    if (state.mode === 'audio') {
      return `
        <div class="ms-field">
          <label for="msAudioFmt"><span>Output Audio Format</span></label>
          <select id="msAudioFmt" class="select">
            <option value="mp3" ${state.audioFormat === 'mp3' ? 'selected' : ''}>MP3 — High Quality VBR</option>
            <option value="m4a" ${state.audioFormat === 'm4a' ? 'selected' : ''}>M4A — AAC 192 kbps</option>
            <option value="wav" ${state.audioFormat === 'wav' ? 'selected' : ''}>WAV — Uncompressed PCM</option>
            <option value="copy" ${state.audioFormat === 'copy' ? 'selected' : ''}>Lossless Stream Copy</option>
          </select>
        </div>
        <div class="ms-field">
          <label class="ms-check-label">
            <input type="checkbox" id="msUseTrim" ${state.useTrim ? 'checked' : ''} />
            <span>Apply In / Out trim range</span>
          </label>
        </div>
      `;
    }

    if (state.mode === 'gif') {
      const selDur = Math.max(0, state.outSec - state.inSec);
      return `
        <div class="grid-2" style="gap:10px">
          <div class="ms-field">
            <label for="msGifWidth"><span>Width</span></label>
            <select id="msGifWidth" class="select">
              <option value="320" ${state.gifWidth === 320 ? 'selected' : ''}>320 px</option>
              <option value="480" ${state.gifWidth === 480 ? 'selected' : ''}>480 px (Standard)</option>
              <option value="640" ${state.gifWidth === 640 ? 'selected' : ''}>640 px (Large)</option>
            </select>
          </div>
          <div class="ms-field">
            <label for="msGifFps"><span>Frame Rate</span></label>
            <select id="msGifFps" class="select">
              <option value="10" ${state.gifFps === 10 ? 'selected' : ''}>10 fps</option>
              <option value="12" ${state.gifFps === 12 ? 'selected' : ''}>12 fps (Standard)</option>
              <option value="15" ${state.gifFps === 15 ? 'selected' : ''}>15 fps (Smooth)</option>
            </select>
          </div>
        </div>
        <div id="msGifWarn" class="callout-warn ${selDur > 20 ? '' : 'hidden'}" style="font-size:12.5px">
          Selected clip is over 20 seconds. Trim to a shorter highlight for a compact GIF file.
        </div>
      `;
    }

    // frame mode
    return `
      <div class="ms-field">
        <label for="msFrameFmt"><span>Image Format</span></label>
        <select id="msFrameFmt" class="select">
          <option value="png" ${state.frameFormat === 'png' ? 'selected' : ''}>PNG — Lossless</option>
          <option value="jpg" ${state.frameFormat === 'jpg' ? 'selected' : ''}>JPG — High Quality</option>
        </select>
      </div>
      <div class="callout-info" style="font-size:12.5px">
        Captures the exact frame at playhead <strong class="mono" id="msFrameTsReadout">${fmtTimecode(state.currentSec)}</strong>. Scrub or nudge the video on the left to pick a frame.
      </div>
    `;
  }

  function renderResultCardHtml() {
    if (!state.result) return '';
    const r = state.result;
    const saved = Number(r.savedPercent || 0);
    const savedText = saved >= 0 ? `${saved.toFixed(1)}% smaller` : `+${Math.abs(saved).toFixed(1)}%`;

    let previewHtml = '';
    if (r.mediaKind === 'video') {
      previewHtml = `<div class="ms-result-preview"><video src="${ctx.escapeHtml(r.previewUrl)}" controls preload="metadata"></video></div>`;
    } else if (r.mediaKind === 'audio') {
      previewHtml = `<div class="ms-result-preview"><audio src="${ctx.escapeHtml(r.previewUrl)}" controls preload="metadata"></audio></div>`;
    } else if (r.mediaKind === 'image') {
      previewHtml = `<div class="ms-result-preview"><img src="${ctx.escapeHtml(r.previewUrl)}" alt="Extracted output" /></div>`;
    }

    return `
      <div class="card mt-2">
        <div class="flex-between">
          <div class="flex-row" style="gap:6px">
            <span style="color:var(--accent);display:inline-flex">${ICONS.check}</span>
            <strong style="font-size:14px">Output Ready</strong>
          </div>
          <span class="badge badge-low mono">${(r.elapsedMs / 1000).toFixed(2)}s</span>
        </div>

        <div class="muted mono mt-1" style="font-size:11.5px;word-break:break-all">${ctx.escapeHtml(r.outputFile)}</div>

        <div class="ms-result-stats">
          <div class="ms-result-stat">
            <div class="stat-label">Output</div>
            <div class="mono" style="font-size:14px;font-weight:650;margin-top:2px">${fmtBytes(r.sizeBytes)}</div>
          </div>
          <div class="ms-result-stat">
            <div class="stat-label">Input</div>
            <div class="mono" style="font-size:14px;font-weight:650;margin-top:2px">${fmtBytes(r.inputSizeBytes)}</div>
          </div>
          <div class="ms-result-stat">
            <div class="stat-label">Delta</div>
            <div class="mono" style="font-size:14px;font-weight:650;margin-top:2px;color:${saved >= 0 ? 'var(--accent)' : 'var(--text)'}">${savedText}</div>
          </div>
        </div>

        ${previewHtml}

        <a class="btn btn-primary" href="${ctx.escapeHtml(r.downloadUrl)}" download="${ctx.escapeHtml(r.outputFile)}" style="width:100%;text-decoration:none">
          ${ICONS.download}
          <span>Download ${ctx.escapeHtml(r.outputFile)}</span>
        </a>

        <details class="ms-cmd-details">
          <summary>Show FFmpeg command</summary>
          <div class="ms-cmd-code">${ctx.escapeHtml(r.command)}</div>
        </details>
      </div>
    `;
  }

  function renderRightPanel() {
    const slot = document.getElementById('msRightPanel');
    if (!slot) return;
    const activeMode = MODES.find((m) => m.id === state.mode) || MODES[0];
    const canRun = Boolean(state.media && state.engine?.ffmpegAvailable && !state.processing);

    slot.innerHTML = `
      <div class="card">
        <div class="flex-between mb-2">
          <h3 style="margin:0;font-size:14.5px;font-weight:600">Operation</h3>
          <span class="mono muted" style="font-size:11.5px">Native FFmpeg</span>
        </div>

        <div class="ms-mode-grid">
          ${MODES.map(
            (m) => `
            <button class="ms-mode-btn ${state.mode === m.id ? 'active' : ''}" data-mode="${m.id}">
              <span class="ms-mode-icon">${m.icon}</span>
              <span>
                <div class="ms-mode-title">${m.label}</div>
                <div class="ms-mode-desc">${m.desc}</div>
              </span>
            </button>`
          ).join('')}
        </div>

        <hr class="section-divider" />

        <div id="msModeControls">
          ${renderModeControlsHtml()}
        </div>

        ${
          state.error
            ? `<div class="callout-warn" style="font-size:12.5px">${ctx.escapeHtml(state.error)}</div>`
            : ''
        }

        <div class="flex-row" style="gap:10px;flex-wrap:nowrap">
          <button
            class="btn btn-primary"
            id="msBtnProcess"
            style="flex:1;padding:9px 14px"
            ${canRun ? '' : 'disabled'}
          >
            ${state.processing ? 'Processing with FFmpeg...' : activeMode.action}
          </button>
          <span id="msElapsedLive" class="mono muted ${state.processing ? '' : 'hidden'}" style="min-width:44px;text-align:right;font-size:12.5px">0.0s</span>
        </div>
        ${
          !state.media
            ? `<div class="muted mt-1" style="font-size:12px">Load a video file on the left to enable processing.</div>`
            : ''
        }
      </div>

      ${renderResultCardHtml()}
    `;

    slot.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.processing) return;
        state.mode = btn.dataset.mode;
        if (state.mode === 'compress' && state.crf < 20) state.crf = 26;
        if (state.mode === 'cut-accurate' && state.crf > 30) state.crf = 22;
        state.error = null;
        renderRightPanel();
      });
    });

    const crfInput = document.getElementById('msCrf');
    crfInput?.addEventListener('input', () => {
      state.crf = Number(crfInput.value);
      const valEl = document.getElementById('msCrfVal');
      if (valEl) {
        const tag =
          state.mode === 'compress'
            ? state.crf <= 23
              ? '(Sharp)'
              : state.crf <= 27
              ? '(Balanced)'
              : '(Aggressive)'
            : state.crf <= 20
            ? '(High)'
            : state.crf <= 25
            ? '(Balanced)'
            : '(Compact)';
        valEl.textContent = `${state.crf} ${tag}`;
      }
    });

    document.getElementById('msMaxHeight')?.addEventListener('change', (e) => {
      state.maxHeight = Number(e.target.value);
    });
    document.getElementById('msMute')?.addEventListener('change', (e) => {
      state.mute = e.target.checked;
    });
    document.getElementById('msUseTrim')?.addEventListener('change', (e) => {
      state.useTrim = e.target.checked;
    });
    document.getElementById('msAudioFmt')?.addEventListener('change', (e) => {
      state.audioFormat = e.target.value;
    });
    document.getElementById('msGifWidth')?.addEventListener('change', (e) => {
      state.gifWidth = Number(e.target.value);
    });
    document.getElementById('msGifFps')?.addEventListener('change', (e) => {
      state.gifFps = Number(e.target.value);
    });
    document.getElementById('msFrameFmt')?.addEventListener('change', (e) => {
      state.frameFormat = e.target.value;
    });
    document.getElementById('msBtnProcess')?.addEventListener('click', runProcess);
  }

  function render() {
    const eng = state.engine || {};
    const statusBadge = eng.ffmpegAvailable
      ? `<span class="badge badge-low mono" title="Source: ${ctx.escapeHtml(eng.ffmpegSource || 'native')}">
           ${ICONS.check}
           <span>FFmpeg ${ctx.escapeHtml(eng.ffmpegVersion || '')} ${formatSourceLabel(eng.ffmpegSource)} — Ready</span>
         </span>`
      : `<span class="badge badge-critical mono">
           ${ICONS.alert}
           <span>FFmpeg Unavailable</span>
         </span>`;

    ctx.main.innerHTML = `
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">Video &amp; Media</h1>
          ${eng.ffmpegAvailable ? `<span class="page-count">FFmpeg ${ctx.escapeHtml(eng.ffmpegVersion || '')}</span>` : ''}
        </div>
        <div class="flex-row" style="gap:8px">
          ${!eng.ffmpegAvailable ? statusBadge : ''}
          <div class="segmented-control" role="tablist" aria-label="Media input mode">
            <button role="tab" aria-selected="${state.sourceTab === 'upload'}" class="${state.sourceTab === 'upload' ? 'active' : ''}" data-source-tab="upload">
              Drop / Browse Video
            </button>
            <button role="tab" aria-selected="${state.sourceTab === 'local'}" class="${state.sourceTab === 'local' ? 'active' : ''}" data-source-tab="local">
              Direct Local Path
            </button>
          </div>
        </div>
      </div>

      ${
        !eng.ffmpegAvailable
          ? `<div class="callout-warn mb-2">
               <strong>FFmpeg engine not detected.</strong> ${ctx.escapeHtml(eng.error || 'Run node scripts/download-pctools.mjs to fetch the bundled FFmpeg archive.')}
             </div>`
          : ''
      }

      <div class="ms-workspace">
        <div id="msLeftPanel"></div>
        <div id="msRightPanel"></div>
      </div>
    `;

    ctx.main.querySelectorAll('[data-source-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.sourceTab;
        if (next === state.sourceTab) return;
        abortUpload();
        state.sourceTab = next;
        state.media = null;
        state.result = null;
        state.error = null;
        render();
      });
    });

    renderSourceCard();
    renderRightPanel();
  }

  // Keyboard shortcuts for NLE efficiency (I = Set In, O = Set Out, Space = Play/Pause)
  const onKeyDown = (e) => {
    if (!state.media) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const videoEl = document.getElementById('msVideo');
    if (!videoEl) return;

    if (e.key === 'i' || e.key === 'I') {
      e.preventDefault();
      state.inSec = clamp(state.currentSec, 0, Math.max(0, state.outSec - 0.05));
      syncTimelineVisuals();
    } else if (e.key === 'o' || e.key === 'O') {
      e.preventDefault();
      const dur = getDuration();
      state.outSec = clamp(state.currentSec, state.inSec + 0.05, dur || state.currentSec);
      syncTimelineVisuals();
    } else if (e.key === ' ') {
      e.preventDefault();
      if (videoEl.paused) videoEl.play().catch(() => {});
      else videoEl.pause();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      seekTo(state.currentSec - (e.shiftKey ? 5 : 1));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      seekTo(state.currentSec + (e.shiftKey ? 5 : 1));
    }
  };

  document.addEventListener('keydown', onKeyDown);
  ctx.onCleanup(() => {
    document.removeEventListener('keydown', onKeyDown);
    clearTimers();
    abortUpload();
  });

  render();
}
