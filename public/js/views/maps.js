// Offline Cartographic World Atlas & Tactical Navigation View

const WAYPOINT_CATEGORIES = {
  shelter: { label: 'Shelter', color: '#1d6b48' },
  water: { label: 'Water', color: '#2563eb' },
  medical: { label: 'Medical', color: '#b91c1c' },
  rally: { label: 'Rally', color: '#b45309' },
  cache: { label: 'Cache', color: '#5b4b8a' },
};

const VALID_CATEGORIES = new Set(Object.keys(WAYPOINT_CATEGORIES));

const MAP_THEMES = {
  light: {
    canvasBg: '#dce7ee',
    ocean: '#dce7ee',
    land: '#f3f1ea',
    border: '#a8a69d',
    stateBorder: '#c6c4bc',
    river: '#6495b5',
    lake: '#c5dae7',
    urban: '#e2ddd1',
    urbanOutline: '#cfc9ba',
    railroad: '#8c867c',
    graticule: '#cfd6d9',
    city: '#1e2421',
    capital: '#b45309',
    cityStroke: '#f3f1ea',
    peak: '#7c6244',
    peakStroke: '#f3f1ea',
    airport: '#1d6b48',
    airportStroke: '#ffffff',
    port: '#2a6382',
    portStroke: '#f3f1ea',
    route: '#b45309',
    routePointStroke: '#ffffff',
    waypointStroke: '#ffffff',
  },
  dark: {
    canvasBg: '#0e1720',
    ocean: '#0e1720',
    land: '#1a201e',
    border: '#3b4642',
    stateBorder: '#2c3632',
    river: '#3a6d8c',
    lake: '#132433',
    urban: '#252e2a',
    urbanOutline: '#313c37',
    railroad: '#5c6661',
    graticule: '#22313e',
    city: '#d4dcd8',
    capital: '#d99b38',
    cityStroke: '#121715',
    peak: '#b39772',
    peakStroke: '#1a201e',
    airport: '#3ea375',
    airportStroke: '#0e1720',
    port: '#5ca0c8',
    portStroke: '#0e1720',
    route: '#d99b38',
    routePointStroke: '#111213',
    waypointStroke: '#111213',
  },
};

const ICONS = {
  search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
  inspect: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="3" x2="12" y2="7"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="3" y1="12" x2="7" y2="12"/><line x1="17" y1="12" x2="21" y2="12"/></svg>`,
  pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>`,
  route: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.2 16.6L11 11l4 2 2.6-4.8"/></svg>`,
  download: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><polyline points="7 11 12 16 17 11"/><path d="M4 20h16"/></svg>`,
  upload: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5"/><polyline points="7 10 12 5 17 10"/><path d="M4 20h16"/></svg>`,
  trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="6" x2="19" y2="6"/><path d="M9 6V4h6v2"/><path d="M7 6l1 14h8l1-14"/></svg>`,
  undo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`,
  close: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
  compass: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/></svg>`,
  shelter: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 10v10h13V10"/></svg>`,
  water: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5C12 3.5 6 10.5 6 14.5a6 6 0 0 0 12 0c0-4-6-11-6-11z"/></svg>`,
  medical: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
  rally: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="3" x2="5" y2="21"/><path d="M5 4h12l-2.5 4.5L17 13H5"/></svg>`,
  cache: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l8-4 8 4v8l-8 4-8-4V8z"/><line x1="12" y1="12" x2="12" y2="20"/><line x1="4" y1="8" x2="12" y2="12"/><line x1="20" y1="8" x2="12" y2="12"/></svg>`,
};

// Geodesic & Coordinate Utilities

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371.0088;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function cardinalDir(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
}

function normalizeLon(lon) {
  let x = ((lon + 180) % 360 + 360) % 360 - 180;
  if (x === -180 && lon > 0) x = 180;
  return x;
}

function toDMS(val, isLat) {
  const hemi = isLat ? (val >= 0 ? 'N' : 'S') : val >= 0 ? 'E' : 'W';
  const abs = Math.abs(val);
  let deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  let min = Math.floor(minFloat);
  let sec = Math.round((minFloat - min) * 60);
  if (sec === 60) {
    sec = 0;
    min += 1;
  }
  if (min === 60) {
    min = 0;
    deg += 1;
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${deg}°${pad(min)}'${pad(sec)}"${hemi}`;
}

function formatDMS(lat, lon) {
  return `${toDMS(lat, true)} ${toDMS(normalizeLon(lon), false)}`;
}

function formatUTM(lat, rawLon) {
  if (lat < -80 || lat > 84) {
    return lat >= 0 ? 'UPS North Polar' : 'UPS South Polar';
  }
  const lon = normalizeLon(rawLon);

  // WGS84 ellipsoid constants
  const a = 6378137.0;
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const e2 = 2 * f - f * f;
  const ep2 = e2 / (1 - e2);

  let zone = Math.floor((lon + 180) / 6) + 1;
  if (zone > 60) zone = 60;
  if (zone < 1) zone = 1;

  // Special UTM zones for Norway & Svalbard
  if (lat >= 56 && lat < 64 && lon >= 3 && lon < 12) {
    zone = 32;
  } else if (lat >= 72 && lat < 84) {
    if (lon >= 0 && lon < 9) zone = 31;
    else if (lon >= 9 && lon < 21) zone = 33;
    else if (lon >= 21 && lon < 33) zone = 35;
    else if (lon >= 33 && lon < 42) zone = 37;
  }

  const bands = 'CDEFGHJKLMNPQRSTUVWX';
  const bandIdx = Math.min(bands.length - 1, Math.max(0, Math.floor((lat + 80) / 8)));
  const band = bands[bandIdx];

  const phi = (lat * Math.PI) / 180;
  const lam = (lon * Math.PI) / 180;
  const lam0 = (((zone - 1) * 6 - 180 + 3) * Math.PI) / 180;

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);

  const N = a / Math.sqrt(1 - e2 * sinPhi * sinPhi);
  const T = tanPhi * tanPhi;
  const C = ep2 * cosPhi * cosPhi;
  const A = cosPhi * (lam - lam0);

  const e4 = e2 * e2;
  const e6 = e4 * e2;
  const M =
    a *
    ((1 - e2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * phi -
      ((3 * e2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * phi) +
      ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * phi) -
      ((35 * e6) / 3072) * Math.sin(6 * phi));

  const easting =
    k0 *
      N *
      (A +
        ((1 - T + C) * A ** 3) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5) / 120) +
    500000;

  let northing =
    k0 *
    (M +
      N *
        tanPhi *
        ((A * A) / 2 +
          ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 +
          ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6) / 720));

  if (lat < 0) northing += 10000000;

  const eStr = String(Math.round(easting)).padStart(6, '0');
  const nStr = String(Math.round(northing)).padStart(7, '0');
  return `${zone}${band} ${eStr}E ${nStr}N`;
}

function parseCoordinateInput(raw) {
  const s = raw.trim();
  if (!s) return null;

  // Format 1: DMS e.g. 39°44'21"N 104°59'25"W
  const dmsRe =
    /^(\d{1,2})\s*[°d]\s*(\d{1,2})\s*['m′]\s*(\d{1,2}(?:\.\d+)?)\s*(?:["s″])?\s*([NS])[\s,;]+(\d{1,3})\s*[°d]\s*(\d{1,2})\s*['m′]\s*(\d{1,2}(?:\.\d+)?)\s*(?:["s″])?\s*([EW])$/i;
  const dms = s.match(dmsRe);
  if (dms) {
    let lat = Number(dms[1]) + Number(dms[2]) / 60 + Number(dms[3]) / 3600;
    let lon = Number(dms[5]) + Number(dms[6]) / 60 + Number(dms[7]) / 3600;
    if (dms[4].toUpperCase() === 'S') lat = -lat;
    if (dms[8].toUpperCase() === 'W') lon = -lon;
    if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) return { lat, lon };
  }

  // Format 2: Decimal with optional hemisphere letters e.g. 39.74, -104.99 or 39.74°N 104.99°W
  const ddRe =
    /^([+-]?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])?[\s,;]+([+-]?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])?$/i;
  const dd = s.match(ddRe);
  if (dd) {
    let lat = Number(dd[1]);
    let lon = Number(dd[3]);
    if (dd[2]) lat = Math.abs(lat) * (dd[2].toUpperCase() === 'S' ? -1 : 1);
    if (dd[4]) lon = Math.abs(lon) * (dd[4].toUpperCase() === 'W' ? -1 : 1);
    if (Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      return { lat, lon };
    }
  }

  return null;
}

function getActiveTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function buildWaypointColorExpr() {
  return [
    'match',
    ['get', 'category'],
    'shelter', WAYPOINT_CATEGORIES.shelter.color,
    'water', WAYPOINT_CATEGORIES.water.color,
    'medical', WAYPOINT_CATEGORIES.medical.color,
    'rally', WAYPOINT_CATEGORIES.rally.color,
    'cache', WAYPOINT_CATEGORIES.cache.color,
    WAYPOINT_CATEGORIES.shelter.color,
  ];
}

function getScopedStyles() {
  return `
    <style id="ot-maps-styles">
      .atlas-shell {
        display: flex;
        height: 100%;
        position: relative;
        background: var(--bg);
      }
      .atlas-sidebar {
        width: 320px;
        background: var(--surface);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        flex-shrink: 0;
      }
      .atlas-sec {
        padding: 13px 15px;
        border-bottom: 1px solid var(--border);
      }
      .atlas-sec:last-child {
        border-bottom: none;
        flex: 1;
      }
      .atlas-head-title {
        margin: 0;
        font-size: 16px;
        font-weight: 650;
        letter-spacing: -0.015em;
        color: var(--text);
      }
      .atlas-head-sub {
        margin: 2px 0 0;
        font-size: 12px;
        color: var(--text-muted);
      }
      .atlas-search-wrap {
        position: relative;
      }
      .atlas-search-icon {
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-muted);
        pointer-events: none;
        display: inline-flex;
      }
      .atlas-search-input {
        width: 100%;
        height: 34px;
        padding: 0 10px 0 32px;
        border-radius: 6px;
        border: 1px solid var(--border);
        background: var(--surface-alt);
        color: var(--text);
        font-size: 12.5px;
        font-family: inherit;
        outline: none;
      }
      .atlas-search-input:focus {
        border-color: var(--accent);
        background: var(--surface);
      }
      .atlas-search-results {
        max-height: 175px;
        overflow-y: auto;
        margin-top: 6px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .atlas-search-results:empty {
        margin-top: 0;
      }
      .atlas-hit {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        padding: 6px 8px;
        border: 1px solid transparent;
        border-radius: 6px;
        background: transparent;
        color: var(--text);
        font-size: 12.5px;
        text-align: left;
        cursor: pointer;
      }
      .atlas-hit:hover {
        background: var(--surface-alt);
        border-color: var(--border);
      }
      .atlas-hit-coord {
        border-color: var(--border);
        background: var(--surface-alt);
      }
      .atlas-mode-group {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 4px;
        padding: 3px;
        background: var(--surface-alt);
        border: 1px solid var(--border);
        border-radius: 7px;
      }
      .atlas-mode-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 30px;
        border: 1px solid transparent;
        border-radius: 5px;
        background: transparent;
        color: var(--text-muted);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .atlas-mode-btn:hover {
        color: var(--text);
      }
      .atlas-mode-btn.active {
        background: var(--surface);
        color: var(--text);
        border-color: var(--border);
      }
      .atlas-label {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        color: var(--text-muted);
        font-size: 12px;
      }
      .atlas-panel {
        margin-top: 10px;
        padding: 10px 11px;
        border: 1px solid var(--border);
        border-radius: 7px;
        background: var(--surface-alt);
        font-size: 12px;
      }
      .atlas-metric-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 8px;
      }
      .atlas-metric {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 5px;
        padding: 6px 8px;
      }
      .atlas-metric-k {
        font-size: 10px;
        font-size: 12px;
        letter-spacing: 0.04em;
        color: var(--text-muted);
      }
      .atlas-metric-v {
        margin-top: 2px;
        font-family: var(--font-mono);
        font-variant-numeric: tabular-nums;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--text);
      }
      .atlas-metric-sub {
        font-family: var(--font-mono);
        font-variant-numeric: tabular-nums;
        font-size: 11px;
        color: var(--text-muted);
      }
      .atlas-layer-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-top: 8px;
      }
      .atlas-layer-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12.5px;
        color: var(--text);
        cursor: pointer;
        user-select: none;
        padding: 2px 0;
      }
      .atlas-layer-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .atlas-layer-row input[type="checkbox"] {
        accent-color: #1d6b48;
        margin: 0;
        cursor: pointer;
      }
      .atlas-swatch {
        width: 10px;
        height: 10px;
        border-radius: 2px;
        flex-shrink: 0;
        border: 1px solid rgba(128,128,128,0.28);
      }
      .atlas-swatch-dot {
        border-radius: 50%;
      }
      .atlas-swatch-line {
        height: 2px;
        width: 12px;
        border: none;
        border-radius: 1px;
      }
      .atlas-cat-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 6px;
      }
      .atlas-cat-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 8px;
        border-radius: 5px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text-muted);
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .atlas-cat-pill.active {
        color: var(--text);
        border-color: var(--cat-color);
        background: var(--surface-alt);
        box-shadow: inset 0 0 0 1px var(--cat-color);
      }
      .atlas-cat-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--cat-color);
        flex-shrink: 0;
      }
      .atlas-wp-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 8px;
      }
      .atlas-wp-card {
        border: 1px solid var(--border);
        border-radius: 7px;
        padding: 8px 10px;
        background: var(--surface);
      }
      .atlas-wp-card:hover {
        border-color: var(--text-muted);
      }
      .atlas-wp-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .atlas-wp-name {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--text);
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        text-align: left;
      }
      .atlas-wp-name:hover {
        text-decoration: underline;
      }
      .atlas-wp-meta {
        margin-top: 3px;
        font-family: var(--font-mono);
        font-variant-numeric: tabular-nums;
        font-size: 11px;
        color: var(--text-muted);
      }
      .atlas-wp-notes {
        margin-top: 4px;
        font-size: 11.5px;
        color: var(--text-muted);
        line-height: 1.35;
      }
      .atlas-btn-ghost {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 7px;
        border-radius: 5px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text-muted);
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .atlas-btn-ghost:hover {
        color: var(--text);
        background: var(--surface-alt);
      }
      .atlas-btn-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border-radius: 5px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-muted);
        cursor: pointer;
      }
      .atlas-btn-icon:hover {
        color: var(--danger);
        background: var(--danger-soft);
      }
      .atlas-canvas-wrap {
        flex: 1;
        position: relative;
        min-width: 0;
      }
      #mapContainer {
        width: 100%;
        height: 100%;
      }
      .atlas-hud {
        position: absolute;
        bottom: 12px;
        left: 12px;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        padding: 6px 11px;
        border-radius: 6px;
        font-family: var(--font-mono);
        font-variant-numeric: tabular-nums;
        font-size: 11.5px;
        line-height: 1.3;
        pointer-events: none;
        z-index: 10;
        background: rgba(255, 255, 255, 0.92);
        color: #1c2220;
        border: 1px solid #c9d1d5;
      }
      [data-theme="dark"] .atlas-hud {
        background: rgba(17, 18, 19, 0.9);
        color: #dfe5e2;
        border-color: #2d3532;
      }
      .atlas-hud-item {
        display: inline-flex;
        align-items: baseline;
        gap: 5px;
      }
      .atlas-hud-k {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.04em;
        opacity: 0.62;
      }
      .atlas-hud-sep {
        width: 1px;
        height: 12px;
        background: currentColor;
        opacity: 0.2;
      }
      .atlas-field-input {
        width: 100%;
        padding: 6px 8px;
        border-radius: 5px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        font-size: 12.5px;
        font-family: inherit;
        outline: none;
      }
      .atlas-field-input:focus {
        border-color: #1d6b48;
      }
      .ot-map-popup .maplibregl-popup-content {
        background: var(--surface);
        color: var(--text);
        border: 1px solid var(--border);
        border-radius: 7px;
        padding: 10px 12px;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
        font-family: var(--font-sans);
        min-width: 185px;
      }
      .ot-map-popup .maplibregl-popup-tip {
        border-top-color: var(--surface);
        border-bottom-color: var(--surface);
      }
      .ot-map-popup .maplibregl-popup-close-button {
        color: var(--text-muted);
        padding: 2px 6px;
        font-size: 15px;
      }
      [data-theme="dark"] .maplibregl-ctrl-group {
        background: #18191b;
        border: 1px solid #2c3431;
      }
      [data-theme="dark"] .maplibregl-ctrl-group button + button {
        border-top-color: #2c3431;
      }
      [data-theme="dark"] .maplibregl-ctrl-group button span {
        filter: invert(0.88);
      }
      [data-theme="dark"] .maplibregl-ctrl-scale {
        background: rgba(17, 18, 19, 0.86);
        color: #dfe5e2;
        border-color: #6b7671;
      }
      @media (max-width: 820px) {
        .atlas-shell { flex-direction: column; }
        .atlas-sidebar { width: 100%; height: 240px; border-right: none; border-bottom: 1px solid var(--border); }
      }
    </style>
  `;
}

export async function renderMaps(ctx) {
  ctx.main.innerHTML = `<div class="loading-state" style="padding:32px">Loading offline vector atlas...</div>`;
  let cancelled = false;
  ctx.onCleanup(() => {
    cancelled = true;
  });
  const [, { layers, waypoints: initialWaypoints }] = await Promise.all([
    ctx.loadVendor ? ctx.loadVendor('maplibre') : Promise.resolve(),
    ctx.api('/api/maps/layers'),
  ]);
  if (cancelled) return;
  let waypoints = initialWaypoints || [];
  let mode = 'pan'; // 'pan' | 'waypoint' | 'measure'
  let measurePts = []; // Array of [lon, lat]
  let pendingCoord = null; // { lat, lon } while inline waypoint form is open
  let selectedCategory = 'shelter';
  let currentTheme = getActiveTheme();

  const hasLayer = (key) => Boolean(layers && layers[key]);

  const layerToggleSpecs = [
    { id: 'lyrStates', label: 'States & Provinces', swatch: 'line', swatchKey: 'stateBorder', targets: ['states-border'], available: hasLayer('states'), checked: true },
    { id: 'lyrRivers', label: 'Rivers & Lakes', swatch: 'line', swatchKey: 'river', targets: ['rivers-line', 'lakes-fill'], available: hasLayer('rivers') || hasLayer('lakes'), checked: true },
    { id: 'lyrUrban', label: 'Urban Areas', swatch: 'box', swatchKey: 'urban', targets: ['urban-fill'], available: hasLayer('urban'), checked: true },
    { id: 'lyrCities', label: 'Populated Cities', swatch: 'dot', swatchKey: 'city', targets: ['cities-dots'], available: hasLayer('cities'), checked: true },
    { id: 'lyrPeaks', label: 'Elevation Peaks', swatch: 'dot', swatchKey: 'peak', targets: ['peaks-dots'], available: hasLayer('peaks'), checked: true },
    { id: 'lyrAirports', label: 'Airports', swatch: 'dot', swatchKey: 'airport', targets: ['airports-dots'], available: hasLayer('airports'), checked: true },
    { id: 'lyrPorts', label: 'Ports & Harbors', swatch: 'dot', swatchKey: 'port', targets: ['ports-dots'], available: hasLayer('ports'), checked: true },
    { id: 'lyrRailroads', label: 'Rail Network (NA)', swatch: 'line', swatchKey: 'railroad', targets: ['railroads-line'], available: hasLayer('railroads_na'), checked: true },
    { id: 'lyrGraticules', label: 'Lat/Lon Graticule Grid', swatch: 'line', swatchKey: 'graticule', targets: ['graticules-line'], available: hasLayer('graticules'), checked: true },
  ].filter((spec) => spec.available);

  const layerChecklistHtml = layerToggleSpecs
    .map((spec) => {
      const swatchClass =
        spec.swatch === 'dot'
          ? 'atlas-swatch atlas-swatch-dot'
          : spec.swatch === 'line'
          ? 'atlas-swatch atlas-swatch-line'
          : 'atlas-swatch';
      return `
        <label class="atlas-layer-row">
          <span class="atlas-layer-left">
            <input type="checkbox" id="${spec.id}" ${spec.checked ? 'checked' : ''} />
            <span>${spec.label}</span>
          </span>
          <span class="${swatchClass}" data-swatch-key="${spec.swatchKey}"></span>
        </label>
      `;
    })
    .join('');

  const catPillsHtml = Object.entries(WAYPOINT_CATEGORIES)
    .map(
      ([key, meta]) => `
        <button type="button" class="atlas-cat-pill ${key === selectedCategory ? 'active' : ''}" data-wp-cat="${key}" style="--cat-color:${meta.color}">
          <span class="atlas-cat-dot"></span>
          <span>${meta.label}</span>
        </button>
      `
    )
    .join('');

  ctx.main.innerHTML = `
    ${getScopedStyles()}
    <div class="atlas-shell">
      <aside class="atlas-sidebar">
        <div class="atlas-sec">
          <h2 class="atlas-head-title">World Atlas</h2>
          <p class="atlas-head-sub">Offline Natural Earth vectors &amp; tactical waypoints</p>
        </div>

        <div class="atlas-sec">
          <div class="atlas-search-wrap">
            <span class="atlas-search-icon">${ICONS.search}</span>
            <input
              type="search"
              id="mapCitySearch"
              class="atlas-search-input"
              placeholder="Search cities or lat, lon (e.g. 39.74, -104.99)"
              autocomplete="off"
            />
          </div>
          <div id="mapCityResults" class="atlas-search-results"></div>
        </div>

        <div class="atlas-sec">
          <div class="atlas-mode-group" role="tablist" aria-label="Map interaction mode">
            <button type="button" class="atlas-mode-btn active" data-map-mode="pan">${ICONS.inspect}<span>Inspect</span></button>
            <button type="button" class="atlas-mode-btn" data-map-mode="waypoint">${ICONS.pin}<span>Pin</span></button>
            <button type="button" class="atlas-mode-btn" data-map-mode="measure">${ICONS.route}<span>Route</span></button>
          </div>

          <div id="pinHintBox" class="atlas-panel hidden">
            <div class="muted">Click any point on the map to place a waypoint.</div>
          </div>

          <form id="waypointInlineForm" class="atlas-panel hidden" autocomplete="off">
            <div class="flex-between" style="margin-bottom:8px">
              <span class="atlas-label">New Waypoint</span>
              <button type="button" id="btnCancelWp" class="atlas-btn-icon" title="Cancel">${ICONS.close}</button>
            </div>
            <div id="wpFormCoord" class="mono muted" style="font-size:11px;margin-bottom:8px;font-variant-numeric:tabular-nums"></div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <input type="text" id="wpFormName" class="atlas-field-input" placeholder="Name (e.g. Spring Water, Rally Alpha)" required maxlength="80" />
              <div>
                <div class="atlas-label" style="font-size:10px">Category</div>
                <div class="atlas-cat-grid" id="wpCatPicker">${catPillsHtml}</div>
              </div>
              <input type="text" id="wpFormNotes" class="atlas-field-input" placeholder="Notes (optional)" maxlength="240" />
              <div class="flex-row" style="justify-content:flex-end;gap:6px;margin-top:2px">
                <button type="button" id="btnCancelWp2" class="atlas-btn-ghost">Cancel</button>
                <button type="submit" class="btn btn-sm btn-primary" style="background:#1d6b48;border-color:#1d6b48">Save Waypoint</button>
              </div>
            </div>
          </form>

          <div id="measureBox" class="atlas-panel hidden">
            <div class="flex-between">
              <span class="atlas-label" id="measureHeader">Route Measurement</span>
              <div class="flex-row" style="gap:4px">
                <button type="button" id="btnUndoRoute" class="atlas-btn-ghost" title="Undo last point">${ICONS.undo}<span>Undo</span></button>
                <button type="button" id="btnClearRoute" class="atlas-btn-ghost" title="Clear route">${ICONS.close}<span>Clear</span></button>
              </div>
            </div>
            <div id="measureBody" style="margin-top:6px">
              <div class="muted">Click 2 or more points on the map to build a multi-segment route.</div>
            </div>
          </div>
        </div>

        <div class="atlas-sec">
          <div class="atlas-label">Map Layers</div>
          <div class="atlas-layer-list">${layerChecklistHtml}</div>
        </div>

        <div class="atlas-sec">
          <div class="flex-between">
            <span class="atlas-label">Waypoints (<span id="wpCount">${waypoints.length}</span>)</span>
            <div class="flex-row" style="gap:5px">
              <button type="button" id="btnExportWp" class="atlas-btn-ghost" title="Export waypoints as JSON">${ICONS.download}<span>Export</span></button>
              <button type="button" id="btnImportWp" class="atlas-btn-ghost" title="Import waypoints from JSON">${ICONS.upload}<span>Import</span></button>
              <input type="file" id="wpImportInput" accept=".json,application/json" class="hidden" />
            </div>
          </div>
          <div id="waypointList" class="atlas-wp-list"></div>
        </div>
      </aside>

      <div class="atlas-canvas-wrap">
        <div id="mapContainer"></div>
        <div class="atlas-hud" id="mapHud" aria-live="polite"></div>
      </div>
    </div>
  `;

  const mapContainer = document.getElementById('mapContainer');
  if (!window.maplibregl) {
    mapContainer.innerHTML =
      '<div style="padding:24px;color:var(--text)">MapLibre GL JS not found in <code>public/vendor/</code>. Run <code>npm run setup</code>.</div>';
    return;
  }

  const focus = ctx.param?.focusCity;
  const startCenter = focus ? [Number(focus.lon), Number(focus.lat)] : [-96.5, 38.8];
  const startZoom = focus ? 6.5 : 3.2;
  const palette = MAP_THEMES[currentTheme];
  mapContainer.style.background = palette.canvasBg;

  function syncSwatches(themeName) {
    const p = MAP_THEMES[themeName];
    ctx.main.querySelectorAll('[data-swatch-key]').forEach((el) => {
      const color = p[el.dataset.swatchKey];
      if (color) el.style.background = color;
    });
  }
  syncSwatches(currentTheme);

  function buildWaypointsGeoJson(wps) {
    return {
      type: 'FeatureCollection',
      features: wps.map((w) => ({
        type: 'Feature',
        properties: {
          id: w.id,
          name: w.name,
          category: VALID_CATEGORIES.has(w.category) ? w.category : 'shelter',
          notes: w.notes || '',
        },
        geometry: { type: 'Point', coordinates: [Number(w.lon), Number(w.lat)] },
      })),
    };
  }

  // Build MapLibre sources & layers in cartographic z-order
  const sources = {};
  const mapLayers = [
    {
      id: 'ocean-bg',
      type: 'background',
      paint: { 'background-color': palette.ocean },
    },
  ];

  if (hasLayer('countries')) {
    sources.countries = { type: 'geojson', data: layers.countries.url };
    mapLayers.push({
      id: 'countries-fill',
      type: 'fill',
      source: 'countries',
      paint: { 'fill-color': palette.land, 'fill-opacity': 1 },
    });
  }

  if (hasLayer('graticules')) {
    sources.graticules = { type: 'geojson', data: layers.graticules.url };
    mapLayers.push({
      id: 'graticules-line',
      type: 'line',
      source: 'graticules',
      paint: {
        'line-color': palette.graticule,
        'line-width': 0.75,
        'line-opacity': 0.82,
      },
    });
  }

  if (hasLayer('urban')) {
    sources.urban = { type: 'geojson', data: layers.urban.url };
    mapLayers.push({
      id: 'urban-fill',
      type: 'fill',
      source: 'urban',
      minzoom: 2.5,
      paint: {
        'fill-color': palette.urban,
        'fill-outline-color': palette.urbanOutline,
        'fill-opacity': 0.9,
      },
    });
  }

  if (hasLayer('lakes')) {
    sources.lakes = { type: 'geojson', data: layers.lakes.url };
    mapLayers.push({
      id: 'lakes-fill',
      type: 'fill',
      source: 'lakes',
      paint: { 'fill-color': palette.lake },
    });
  }

  if (hasLayer('rivers')) {
    sources.rivers = { type: 'geojson', data: layers.rivers.url };
    mapLayers.push({
      id: 'rivers-line',
      type: 'line',
      source: 'rivers',
      paint: {
        'line-color': palette.river,
        'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.55, 7, 1.75],
      },
    });
  }

  if (hasLayer('railroads_na')) {
    sources.railroads_na = { type: 'geojson', data: layers.railroads_na.url };
    mapLayers.push({
      id: 'railroads-line',
      type: 'line',
      source: 'railroads_na',
      minzoom: 4,
      paint: {
        'line-color': palette.railroad,
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.65, 9, 1.4],
        'line-dasharray': [3, 2],
        'line-opacity': 0.85,
      },
    });
  }

  if (hasLayer('states')) {
    sources.states = { type: 'geojson', data: layers.states.url };
    mapLayers.push({
      id: 'states-border',
      type: 'line',
      source: 'states',
      paint: {
        'line-color': palette.stateBorder,
        'line-width': 0.7,
        'line-dasharray': [2, 2],
      },
    });
  }

  if (hasLayer('countries')) {
    mapLayers.push({
      id: 'countries-border',
      type: 'line',
      source: 'countries',
      paint: { 'line-color': palette.border, 'line-width': 1.05 },
    });
  }

  if (hasLayer('peaks')) {
    sources.peaks = { type: 'geojson', data: layers.peaks.url };
    mapLayers.push({
      id: 'peaks-dots',
      type: 'circle',
      source: 'peaks',
      minzoom: 3.2,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3.2, 2.5, 8, 4.5],
        'circle-color': palette.peak,
        'circle-stroke-width': 1,
        'circle-stroke-color': palette.peakStroke,
      },
    });
  }

  if (hasLayer('ports')) {
    sources.ports = { type: 'geojson', data: layers.ports.url };
    mapLayers.push({
      id: 'ports-dots',
      type: 'circle',
      source: 'ports',
      minzoom: 3.5,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3.5, 2.2, 8, 4.2],
        'circle-color': palette.port,
        'circle-stroke-width': 1,
        'circle-stroke-color': palette.portStroke,
      },
    });
  }

  if (hasLayer('airports')) {
    sources.airports = { type: 'geojson', data: layers.airports.url };
    mapLayers.push({
      id: 'airports-dots',
      type: 'circle',
      source: 'airports',
      minzoom: 3,
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          3,
          ['case', ['==', ['get', 'type'], 'major'], 3.2, 1.8],
          8,
          ['case', ['==', ['get', 'type'], 'major'], 5.2, 3.6],
        ],
        'circle-color': palette.airport,
        'circle-stroke-width': 1,
        'circle-stroke-color': palette.airportStroke,
      },
    });
  }

  if (hasLayer('cities')) {
    sources.cities = { type: 'geojson', data: layers.cities.url };
    mapLayers.push({
      id: 'cities-dots',
      type: 'circle',
      source: 'cities',
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          2,
          ['case', ['==', ['get', 'adm0cap'], 1], 3.4, ['>=', ['coalesce', ['get', 'pop_max'], 0], 1500000], 3, 1.1],
          6,
          ['case', ['==', ['get', 'adm0cap'], 1], 5, ['>=', ['coalesce', ['get', 'pop_max'], 0], 500000], 4.2, 2.2],
          10,
          ['case', ['==', ['get', 'adm0cap'], 1], 6.5, 5],
        ],
        'circle-color': ['case', ['==', ['get', 'adm0cap'], 1], palette.capital, palette.city],
        'circle-stroke-color': palette.cityStroke,
        'circle-stroke-width': 0.9,
      },
    });
  }

  // Dynamic overlay sources
  sources.measure = { type: 'geojson', data: { type: 'FeatureCollection', features: [] } };
  sources.measurePts = { type: 'geojson', data: { type: 'FeatureCollection', features: [] } };
  sources.pendingWp = { type: 'geojson', data: { type: 'FeatureCollection', features: [] } };
  sources.waypoints = { type: 'geojson', data: buildWaypointsGeoJson(waypoints) };

  mapLayers.push(
    {
      id: 'measure-line',
      type: 'line',
      source: 'measure',
      paint: {
        'line-color': palette.route,
        'line-width': 2.4,
        'line-dasharray': [3, 2],
      },
    },
    {
      id: 'measure-points',
      type: 'circle',
      source: 'measurePts',
      paint: {
        'circle-radius': 4.5,
        'circle-color': palette.route,
        'circle-stroke-color': palette.routePointStroke,
        'circle-stroke-width': 1.8,
      },
    },
    {
      id: 'pending-wp-ring',
      type: 'circle',
      source: 'pendingWp',
      paint: {
        'circle-radius': 9,
        'circle-color': 'rgba(29, 107, 72, 0.16)',
        'circle-stroke-color': '#1d6b48',
        'circle-stroke-width': 2,
      },
    },
    {
      id: 'waypoints-dots',
      type: 'circle',
      source: 'waypoints',
      paint: {
        'circle-radius': 6.5,
        'circle-color': buildWaypointColorExpr(),
        'circle-stroke-color': palette.waypointStroke,
        'circle-stroke-width': 2,
      },
    }
  );

  const map = new window.maplibregl.Map({
    container: 'mapContainer',
    style: { version: 8, sources, layers: mapLayers },
    center: startCenter,
    zoom: startZoom,
    attributionControl: false,
  });
  map.addControl(new window.maplibregl.NavigationControl({ showCompass: true }), 'top-right');
  map.addControl(new window.maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');

  // Apply light/dark cartographic theme live
  function applyMapTheme(themeName) {
    currentTheme = themeName === 'dark' ? 'dark' : 'light';
    const p = MAP_THEMES[currentTheme];
    mapContainer.style.background = p.canvasBg;
    syncSwatches(currentTheme);

    const repaint = () => {
      const setP = (id, prop, val) => {
        if (map.getLayer(id)) map.setPaintProperty(id, prop, val);
      };
      setP('ocean-bg', 'background-color', p.ocean);
      setP('countries-fill', 'fill-color', p.land);
      setP('countries-border', 'line-color', p.border);
      setP('states-border', 'line-color', p.stateBorder);
      setP('graticules-line', 'line-color', p.graticule);
      setP('urban-fill', 'fill-color', p.urban);
      setP('urban-fill', 'fill-outline-color', p.urbanOutline);
      setP('lakes-fill', 'fill-color', p.lake);
      setP('rivers-line', 'line-color', p.river);
      setP('railroads-line', 'line-color', p.railroad);
      setP('peaks-dots', 'circle-color', p.peak);
      setP('peaks-dots', 'circle-stroke-color', p.peakStroke);
      setP('ports-dots', 'circle-color', p.port);
      setP('ports-dots', 'circle-stroke-color', p.portStroke);
      setP('airports-dots', 'circle-color', p.airport);
      setP('airports-dots', 'circle-stroke-color', p.airportStroke);
      setP('cities-dots', 'circle-color', ['case', ['==', ['get', 'adm0cap'], 1], p.capital, p.city]);
      setP('cities-dots', 'circle-stroke-color', p.cityStroke);
      setP('measure-line', 'line-color', p.route);
      setP('measure-points', 'circle-color', p.route);
      setP('measure-points', 'circle-stroke-color', p.routePointStroke);
      setP('waypoints-dots', 'circle-stroke-color', p.waypointStroke);
    };

    if (map.isStyleLoaded()) repaint();
    else map.once('load', repaint);
  }

  const onThemeEvent = (ev) => {
    const next = ev?.detail?.theme || getActiveTheme();
    applyMapTheme(next);
  };
  window.addEventListener('ot-theme-change', onThemeEvent);
  document.addEventListener('ot-theme-change', onThemeEvent);

  const themeObserver = new MutationObserver(() => {
    const next = getActiveTheme();
    if (next !== currentTheme) applyMapTheme(next);
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  // Live Coordinate HUD (DD + DMS + UTM + Zoom)
  let lastHudCoords = { lat: startCenter[1], lon: startCenter[0] };
  function updateHud(lat, lon) {
    lastHudCoords = { lat, lon };
    const hud = document.getElementById('mapHud');
    if (!hud) return;
    const normLon = normalizeLon(lon);
    const latStr = `${lat >= 0 ? ' ' : ''}${lat.toFixed(4)}°`;
    const lonStr = `${normLon >= 0 ? ' ' : ''}${normLon.toFixed(4)}°`;
    hud.innerHTML = `
      <span class="atlas-hud-item"><span class="atlas-hud-k">DD</span><span>${latStr}, ${lonStr}</span></span>
      <span class="atlas-hud-sep"></span>
      <span class="atlas-hud-item"><span class="atlas-hud-k">DMS</span><span>${formatDMS(lat, normLon)}</span></span>
      <span class="atlas-hud-sep"></span>
      <span class="atlas-hud-item"><span class="atlas-hud-k">UTM</span><span>${formatUTM(lat, normLon)}</span></span>
      <span class="atlas-hud-sep"></span>
      <span class="atlas-hud-item"><span class="atlas-hud-k">Z</span><span>${map.getZoom().toFixed(1)}</span></span>
    `;
  }
  updateHud(startCenter[1], startCenter[0]);
  map.on('mousemove', (e) => updateHud(e.lngLat.lat, e.lngLat.lng));
  map.on('zoom', () => updateHud(lastHudCoords.lat, lastHudCoords.lon));

  // Inline Waypoint Form Controls
  const pinHintBox = document.getElementById('pinHintBox');
  const wpForm = document.getElementById('waypointInlineForm');
  const wpFormCoord = document.getElementById('wpFormCoord');
  const wpFormName = document.getElementById('wpFormName');
  const wpFormNotes = document.getElementById('wpFormNotes');
  const wpCatPicker = document.getElementById('wpCatPicker');

  function setPendingMarker(coord) {
    pendingCoord = coord;
    const fc = coord
      ? {
          type: 'FeatureCollection',
          features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [coord.lon, coord.lat] } }],
        }
      : { type: 'FeatureCollection', features: [] };
    map.getSource('pendingWp')?.setData(fc);
  }

  function openWaypointForm(lat, lon, prefillName = '') {
    const normLon = normalizeLon(lon);
    setPendingMarker({ lat, lon: normLon });
    pinHintBox.classList.add('hidden');
    wpForm.classList.remove('hidden');
    wpFormCoord.textContent = `${lat.toFixed(5)}, ${normLon.toFixed(5)} · ${formatUTM(lat, normLon)}`;
    wpFormName.value = prefillName;
    wpFormNotes.value = '';
    wpFormName.focus();
  }

  function closeWaypointForm() {
    setPendingMarker(null);
    wpForm.classList.add('hidden');
    if (mode === 'waypoint') pinHintBox.classList.remove('hidden');
  }

  wpCatPicker.querySelectorAll('[data-wp-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCategory = btn.dataset.wpCat;
      wpCatPicker.querySelectorAll('[data-wp-cat]').forEach((b) => {
        b.classList.toggle('active', b.dataset.wpCat === selectedCategory);
      });
    });
  });

  document.getElementById('btnCancelWp').addEventListener('click', closeWaypointForm);
  document.getElementById('btnCancelWp2').addEventListener('click', closeWaypointForm);

  wpForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!pendingCoord) return;
    const name = wpFormName.value.trim();
    if (!name) {
      wpFormName.focus();
      return;
    }
    const notes = wpFormNotes.value.trim();
    try {
      const { waypoint } = await ctx.api('/api/maps/waypoints', {
        method: 'POST',
        body: JSON.stringify({
          name,
          category: selectedCategory,
          lat: pendingCoord.lat,
          lon: pendingCoord.lon,
          notes,
        }),
      });
      waypoints.unshift(waypoint);
      map.getSource('waypoints')?.setData(buildWaypointsGeoJson(waypoints));
      renderWaypointList();
      closeWaypointForm();
      ctx.toast(`Saved waypoint "${name}"`);
    } catch (err) {
      ctx.toast(`Failed to save waypoint: ${err.message}`);
    }
  });

  // Multi-Segment Route Measurement
  const measureBox = document.getElementById('measureBox');
  const measureHeader = document.getElementById('measureHeader');
  const measureBody = document.getElementById('measureBody');

  function updateRouteDisplay() {
    const ptFeatures = measurePts.map((coord, i) => ({
      type: 'Feature',
      properties: { index: i + 1 },
      geometry: { type: 'Point', coordinates: coord },
    }));
    const lineFeatures =
      measurePts.length >= 2
        ? [{ type: 'Feature', geometry: { type: 'LineString', coordinates: measurePts } }]
        : [];

    map.getSource('measure')?.setData({ type: 'FeatureCollection', features: lineFeatures });
    map.getSource('measurePts')?.setData({ type: 'FeatureCollection', features: ptFeatures });

    if (measurePts.length === 0) {
      measureHeader.textContent = 'Route Measurement';
      measureBody.innerHTML = `<div class="muted">Click 2 or more points on the map to build a multi-segment route.</div>`;
      return;
    }

    if (measurePts.length === 1) {
      const [lon, lat] = measurePts[0];
      measureHeader.textContent = 'Route · 1 pt';
      measureBody.innerHTML = `
        <div class="muted">Start set at <span class="mono">${lat.toFixed(4)}, ${normalizeLon(lon).toFixed(4)}</span>. Click next point to measure leg &amp; bearing.</div>
      `;
      return;
    }

    let totalKm = 0;
    let lastLegKm = 0;
    for (let i = 1; i < measurePts.length; i++) {
      const [lon1, lat1] = measurePts[i - 1];
      const [lon2, lat2] = measurePts[i];
      const seg = haversineKm(lat1, lon1, lat2, lon2);
      totalKm += seg;
      lastLegKm = seg;
    }

    const prev = measurePts[measurePts.length - 2];
    const curr = measurePts[measurePts.length - 1];
    const brg = bearingDeg(prev[1], prev[0], curr[1], curr[0]);
    const backAz = (brg + 180) % 360;
    const legs = measurePts.length - 1;

    const totalMi = totalKm * 0.621371;
    const legMi = lastLegKm * 0.621371;

    measureHeader.textContent = `Route · ${measurePts.length} pts · ${legs} ${legs === 1 ? 'leg' : 'legs'}`;
    measureBody.innerHTML = `
      <div class="atlas-metric-grid">
        <div class="atlas-metric">
          <div class="atlas-metric-k">Total Distance</div>
          <div class="atlas-metric-v">${totalKm.toFixed(1)} km</div>
          <div class="atlas-metric-sub">${totalMi.toFixed(1)} mi</div>
        </div>
        <div class="atlas-metric">
          <div class="atlas-metric-k">Last Leg</div>
          <div class="atlas-metric-v">${lastLegKm.toFixed(1)} km</div>
          <div class="atlas-metric-sub">${legMi.toFixed(1)} mi</div>
        </div>
        <div class="atlas-metric">
          <div class="atlas-metric-k">True Bearing</div>
          <div class="atlas-metric-v">${String(Math.round(brg) % 360).padStart(3, '0')}° T</div>
          <div class="atlas-metric-sub">${cardinalDir(brg)}</div>
        </div>
        <div class="atlas-metric">
          <div class="atlas-metric-k">Back-Azimuth</div>
          <div class="atlas-metric-v">${String(Math.round(backAz) % 360).padStart(3, '0')}° T</div>
          <div class="atlas-metric-sub">${cardinalDir(backAz)}</div>
        </div>
      </div>
    `;
  }

  function clearRoute() {
    measurePts = [];
    updateRouteDisplay();
  }

  document.getElementById('btnClearRoute').addEventListener('click', clearRoute);
  document.getElementById('btnUndoRoute').addEventListener('click', () => {
    if (measurePts.length > 0) {
      measurePts.pop();
      updateRouteDisplay();
    }
  });

  // Waypoint List, Export & Import
  function renderWaypointList() {
    const countEl = document.getElementById('wpCount');
    if (countEl) countEl.textContent = String(waypoints.length);
    const list = document.getElementById('waypointList');
    if (!list) return;

    if (waypoints.length === 0) {
      list.innerHTML = `<div class="muted" style="font-size:12px;line-height:1.45">No waypoints saved. Switch to <strong>Pin</strong> mode and click the map, or import a JSON waypoint file.</div>`;
      return;
    }

    list.innerHTML = waypoints
      .map((w) => {
        const cat = VALID_CATEGORIES.has(w.category) ? w.category : 'shelter';
        const meta = WAYPOINT_CATEGORIES[cat];
        const icon = ICONS[cat] || ICONS.pin;
        return `
          <div class="atlas-wp-card">
            <div class="atlas-wp-top">
              <button type="button" class="atlas-wp-name" data-fly-wp="${ctx.escapeHtml(w.id)}">
                <span style="color:${meta.color};display:inline-flex">${icon}</span>
                <span>${ctx.escapeHtml(w.name)}</span>
              </button>
              <button type="button" class="atlas-btn-icon" data-del-wp="${ctx.escapeHtml(w.id)}" title="Delete waypoint">${ICONS.trash}</button>
            </div>
            <div class="atlas-wp-meta">
              ${Number(w.lat).toFixed(4)}, ${Number(w.lon).toFixed(4)} · <span style="color:${meta.color};font-weight:600">${meta.label}</span>
            </div>
            ${w.notes ? `<div class="atlas-wp-notes">${ctx.escapeHtml(w.notes)}</div>` : ''}
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('[data-fly-wp]').forEach((el) => {
      el.addEventListener('click', () => {
        const w = waypoints.find((x) => x.id === el.dataset.flyWp);
        if (!w) return;
        map.flyTo({ center: [Number(w.lon), Number(w.lat)], zoom: 8 });
        showPopup(Number(w.lon), Number(w.lat), w.name, [
          `Category: ${WAYPOINT_CATEGORIES[w.category]?.label || w.category}`,
          w.notes || null,
          formatUTM(Number(w.lat), Number(w.lon)),
        ]);
      });
    });

    list.querySelectorAll('[data-del-wp]').forEach((el) => {
      el.addEventListener('click', async () => {
        const id = el.dataset.delWp;
        await ctx.api(`/api/maps/waypoints/${encodeURIComponent(id)}`, { method: 'DELETE' });
        waypoints = waypoints.filter((x) => x.id !== id);
        map.getSource('waypoints')?.setData(buildWaypointsGeoJson(waypoints));
        renderWaypointList();
      });
    });
  }
  renderWaypointList();

  // Export Waypoints JSON
  document.getElementById('btnExportWp').addEventListener('click', () => {
    const payload = {
      format: 'offline-toolbox-waypoints',
      version: 1,
      exportedAt: new Date().toISOString(),
      waypoints: waypoints.map((w) => ({
        id: w.id,
        name: w.name,
        category: w.category,
        lat: Number(w.lat),
        lon: Number(w.lon),
        notes: w.notes || '',
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offline-toolbox-waypoints-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    ctx.toast(`Exported ${waypoints.length} waypoint${waypoints.length === 1 ? '' : 's'}`);
  });

  // Import Waypoints JSON
  const wpImportInput = document.getElementById('wpImportInput');
  document.getElementById('btnImportWp').addEventListener('click', () => wpImportInput.click());
  wpImportInput.addEventListener('change', async () => {
    const file = wpImportInput.files?.[0];
    wpImportInput.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawList = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.waypoints) ? parsed.waypoints : null;
      if (!rawList) throw new Error('Expected a JSON array or { waypoints: [...] }');

      let imported = 0;
      for (const item of rawList) {
        const name = String(item?.name || '').trim();
        const lat = Number(item?.lat);
        const lon = Number(item?.lon);
        if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue;
        const cat = VALID_CATEGORIES.has(item.category) ? item.category : 'rally';
        await ctx.api('/api/maps/waypoints', {
          method: 'POST',
          body: JSON.stringify({
            id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : undefined,
            name: name.slice(0, 80),
            category: cat,
            lat,
            lon,
            notes: typeof item.notes === 'string' ? item.notes.slice(0, 240) : '',
          }),
        });
        imported += 1;
      }

      const refreshed = await ctx.api('/api/maps/waypoints');
      waypoints = refreshed.waypoints || [];
      map.getSource('waypoints')?.setData(buildWaypointsGeoJson(waypoints));
      renderWaypointList();
      ctx.toast(`Imported ${imported} waypoint${imported === 1 ? '' : 's'}`);
    } catch (err) {
      ctx.toast(`Import failed: ${err.message}`);
    }
  });

  // Clean themed MapLibre popup helper
  let activePopup = null;
  function showPopup(lon, lat, title, lines = [], actionHtml = '') {
    if (activePopup) activePopup.remove();
    const normLon = normalizeLon(lon);
    const bodyLines = lines
      .filter(Boolean)
      .map((line) => `<div style="margin-top:3px;font-size:12px;color:var(--text-muted)">${ctx.escapeHtml(line)}</div>`)
      .join('');
    activePopup = new window.maplibregl.Popup({ className: 'ot-map-popup', maxWidth: '280px' })
      .setLngLat([normLon, lat])
      .setHTML(`
        <div>
          <div style="font-size:13px;font-weight:650;color:var(--text)">${ctx.escapeHtml(title)}</div>
          ${bodyLines}
          <div class="mono" style="margin-top:6px;padding-top:5px;border-top:1px solid var(--border);font-size:11px;color:var(--text-muted);font-variant-numeric:tabular-nums">
            ${lat.toFixed(4)}, ${normLon.toFixed(4)}
          </div>
          ${actionHtml}
        </div>
      `)
      .addTo(map);
    return activePopup;
  }

  // Click handler for Inspect / Pin Waypoint / Measure Route
  map.on('click', (e) => {
    const lat = e.lngLat.lat;
    const lon = normalizeLon(e.lngLat.lng);

    if (mode === 'waypoint') {
      openWaypointForm(lat, lon);
      return;
    }

    if (mode === 'measure') {
      measurePts.push([lon, lat]);
      updateRouteDisplay();
      return;
    }

    // Inspect topmost feature
    const inspectable = [
      'waypoints-dots',
      'airports-dots',
      'ports-dots',
      'cities-dots',
      'peaks-dots',
      'countries-fill',
    ].filter((id) => map.getLayer(id));

    const features = map.queryRenderedFeatures(e.point, { layers: inspectable });
    if (features.length === 0) return;

    const f = features[0];
    const p = f.properties || {};

    if (f.layer.id === 'waypoints-dots') {
      const catLabel = WAYPOINT_CATEGORIES[p.category]?.label || p.category || 'Waypoint';
      showPopup(lon, lat, p.name || 'Waypoint', [
        `Waypoint · ${catLabel}`,
        p.notes || null,
        `UTM ${formatUTM(lat, lon)}`,
      ]);
      return;
    }

    if (f.layer.id === 'airports-dots') {
      const codes = [p.iata_code, p.gps_code].filter(Boolean).join(' / ');
      showPopup(lon, lat, p.name_en || p.name || 'Airport', [
        codes ? `Airport · ${codes}` : 'Airport',
        p.type ? `Class: ${p.type}` : null,
        `UTM ${formatUTM(lat, lon)}`,
      ]);
      return;
    }

    if (f.layer.id === 'ports-dots') {
      showPopup(lon, lat, p.name || 'Port', [
        'Maritime Port / Harbor',
        `UTM ${formatUTM(lat, lon)}`,
      ]);
      return;
    }

    if (f.layer.id === 'cities-dots') {
      const region = [p.adm1name, p.adm0name].filter(Boolean).join(', ');
      const pop = Number(p.pop_max || 0);
      showPopup(lon, lat, p.name || 'City', [
        p.adm0cap === 1 ? `National Capital · ${region}` : region,
        pop > 0 ? `Population: ${pop.toLocaleString()}` : null,
        `UTM ${formatUTM(lat, lon)}`,
      ]);
      return;
    }

    if (f.layer.id === 'peaks-dots') {
      const elevM = Number(p.elevation || 0);
      const elevFt = Math.round(elevM * 3.28084);
      showPopup(lon, lat, p.name || 'Peak', [
        elevM ? `Elevation: ${elevM.toLocaleString()} m (${elevFt.toLocaleString()} ft)` : 'Elevation Peak',
        p.region || null,
      ]);
      return;
    }

    if (f.layer.id === 'countries-fill') {
      const pop = Number(p.POP_EST || 0);
      showPopup(lon, lat, p.NAME || p.ADMIN || 'Territory', [
        [p.SUBREGION, p.CONTINENT].filter(Boolean).join(' · ') || null,
        pop > 0 ? `Est. Population: ${pop.toLocaleString()}` : null,
      ]);
    }
  });

  // Mode switching
  function setMode(nextMode) {
    mode = nextMode;
    ctx.main.querySelectorAll('[data-map-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mapMode === mode);
    });
    map.getCanvas().style.cursor = mode === 'pan' ? '' : 'crosshair';

    if (mode === 'waypoint') {
      pinHintBox.classList.remove('hidden');
      measureBox.classList.add('hidden');
    } else if (mode === 'measure') {
      closeWaypointForm();
      pinHintBox.classList.add('hidden');
      measureBox.classList.remove('hidden');
      updateRouteDisplay();
    } else {
      closeWaypointForm();
      pinHintBox.classList.add('hidden');
      measureBox.classList.add('hidden');
      clearRoute();
    }
  }

  ctx.main.querySelectorAll('[data-map-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mapMode));
  });

  // Keyboard shortcuts while map view is active
  const onKeyDown = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape') {
      if (pendingCoord) closeWaypointForm();
      else if (mode === 'measure' && measurePts.length > 0) clearRoute();
      else if (mode !== 'pan') setMode('pan');
    } else if (e.key === 'Backspace' && mode === 'measure' && measurePts.length > 0) {
      e.preventDefault();
      measurePts.pop();
      updateRouteDisplay();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Layer visibility toggles
  for (const spec of layerToggleSpecs) {
    document.getElementById(spec.id)?.addEventListener('change', (e) => {
      const vis = e.target.checked ? 'visible' : 'none';
      for (const layerId of spec.targets) {
        if (map.getLayer(layerId)) map.setLayoutProperty(layerId, 'visibility', vis);
      }
    });
  }

  // City Search + Direct Jump-to-Coordinates
  let searchTimer = null;
  const searchInput = document.getElementById('mapCitySearch');
  const resultsEl = document.getElementById('mapCityResults');

  function flyToCoordinates(lat, lon, label = 'Coordinate Jump') {
    const normLon = normalizeLon(lon);
    map.flyTo({ center: [normLon, lat], zoom: 8 });
    updateHud(lat, normLon);
    const popup = showPopup(
      normLon,
      lat,
      label,
      [`DMS ${formatDMS(lat, normLon)}`, `UTM ${formatUTM(lat, normLon)}`],
      `<button type="button" id="popupQuickPin" class="atlas-btn-ghost" style="margin-top:8px;width:100%;justify-content:center">${ICONS.pin}<span>Pin as Waypoint</span></button>`
    );
    const pinBtn = popup.getElement()?.querySelector('#popupQuickPin');
    if (pinBtn) {
      pinBtn.addEventListener('click', () => {
        popup.remove();
        setMode('waypoint');
        openWaypointForm(lat, normLon);
      });
    }
  }

  searchInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const coords = parseCoordinateInput(searchInput.value);
    if (coords) {
      e.preventDefault();
      flyToCoordinates(coords.lat, coords.lon);
      resultsEl.innerHTML = '';
    }
  });

  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const q = searchInput.value.trim();
    if (q.length < 2) {
      resultsEl.innerHTML = '';
      return;
    }

    const coords = parseCoordinateInput(q);
    if (coords) {
      const utm = formatUTM(coords.lat, coords.lon);
      resultsEl.innerHTML = `
        <button type="button" class="atlas-hit atlas-hit-coord" id="coordJumpBtn">
          <span style="display:inline-flex;align-items:center;gap:6px">
            ${ICONS.compass}
            <strong class="mono">${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}</strong>
          </span>
          <span class="muted mono" style="font-size:10.5px">${utm.split(' ')[0]} · Jump</span>
        </button>
      `;
      document.getElementById('coordJumpBtn')?.addEventListener('click', () => {
        flyToCoordinates(coords.lat, coords.lon);
        resultsEl.innerHTML = '';
      });
      return;
    }

    searchTimer = setTimeout(async () => {
      try {
        const { local } = await ctx.api(`/api/search?q=${encodeURIComponent(q)}&kind=city&limit=10`);
        if (!local || local.length === 0) {
          resultsEl.innerHTML = `<div class="muted" style="font-size:12px;padding:4px 6px">No matching cities. Try a city name or lat, lon.</div>`;
          return;
        }
        resultsEl.innerHTML = local
          .map(
            (c) => `
            <button type="button" class="atlas-hit" data-city-lat="${c.meta.lat}" data-city-lon="${c.meta.lon}" data-city-name="${ctx.escapeHtml(c.title)}" data-city-country="${ctx.escapeHtml(c.meta.country || '')}">
              <span>${ctx.escapeHtml(c.title)}</span>
              <span class="muted" style="font-size:11px">${ctx.escapeHtml(c.meta.country || '')}</span>
            </button>
          `
          )
          .join('');
        resultsEl.querySelectorAll('[data-city-lat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const lat = Number(btn.dataset.cityLat);
            const lon = Number(btn.dataset.cityLon);
            const title = btn.dataset.cityName;
            const country = btn.dataset.cityCountry;
            map.flyTo({ center: [lon, lat], zoom: 7 });
            showPopup(lon, lat, title, [country || null, `UTM ${formatUTM(lat, lon)}`]);
          });
        });
      } catch {
        resultsEl.innerHTML = '';
      }
    }, 150);
  });

  // If navigated with focusCity param, show popup cleanly once loaded
  if (focus && Number.isFinite(Number(focus.lat)) && Number.isFinite(Number(focus.lon))) {
    map.once('load', () => {
      showPopup(Number(focus.lon), Number(focus.lat), focus.name || 'Selected Location', [
        focus.country || null,
        `UTM ${formatUTM(Number(focus.lat), Number(focus.lon))}`,
      ]);
    });
  }

  ctx.onCleanup(() => {
    clearTimeout(searchTimer);
    window.removeEventListener('ot-theme-change', onThemeEvent);
    document.removeEventListener('ot-theme-change', onThemeEvent);
    window.removeEventListener('keydown', onKeyDown);
    themeObserver.disconnect();
    if (activePopup) activePopup.remove();
    map.remove();
  });
}
