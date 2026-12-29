// Offline Toolbox App Shell — Lazy views, URL Hash Routing (U36), Shared Unified Search

const vendorPromises = new Map();
const apiCache = new Map();

function injectStylesheet(href) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`link[href="${href}"]`)) return resolve();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = () => reject(new Error(`Failed to load ${href}`));
    document.head.appendChild(link);
  });
}

function injectScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export function loadVendor(name) {
  if (vendorPromises.has(name)) return vendorPromises.get(name);
  let p;
  if (name === 'maplibre') {
    p = Promise.all([
      injectStylesheet('/vendor/maplibre-gl.css'),
      injectScript('/vendor/maplibre-gl.js'),
    ]);
  } else if (name === 'pdf-lib') {
    p = injectScript('/vendor/pdf-lib.min.js');
  } else if (name === 'fflate') {
    p = injectScript('/vendor/fflate.js');
  } else {
    return Promise.reject(new Error(`Unknown vendor bundle: ${name}`));
  }
  vendorPromises.set(name, p);
  return p;
}

export const appState = {
  route: 'home',
  routeParam: null,
  status: null,
  cleanup: null,
};

const ICON_SUN = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
const ICON_MOON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

const SEARCH_GROUP_META = {
  'field-guide': {
    section: 'Field Guides',
    label: 'Guide',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>`,
  },
  ebook: {
    section: 'E-Books',
    label: 'Book',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5zM22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2V5.5z"/></svg>`,
  },
  city: {
    section: 'Map Cities',
    label: 'City',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2"/></svg>`,
  },
  translate: {
    section: 'Phrasebook',
    label: 'Phrase',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M9 4v2m-4 9c2.5-1.5 5-4.5 6-9M7 9c1 2.5 3 4.8 5 6"/><path d="M13 19l4-10 4 10m-6.8-3h5.6"/></svg>`,
  },
  wiki: {
    section: 'Offline Wikis',
    label: 'Wiki',
    icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
  },
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function apiCached(path, ttlMs = 60000) {
  const hit = apiCache.get(path);
  if (hit && Date.now() - hit.at < ttlMs) return hit.data;
  const data = await api(path);
  apiCache.set(path, { at: Date.now(), data });
  return data;
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    apiCache.clear();
    return;
  }
  for (const key of apiCache.keys()) {
    if (key.startsWith(prefix)) apiCache.delete(key);
  }
}

export function toast(msg, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), ms);
}

// Exception-only real-state topbar indicator (U6/U9): hidden when nominal
function syncStatusAlert(status, unreachable = false) {
  const btn = document.getElementById('statusAlert');
  if (!btn) return;
  if (unreachable) {
    btn.textContent = 'Local server unreachable';
    btn.className = 'status-alert danger';
    btn.onclick = () => refreshStatus();
    return;
  }
  if (status?.storage && !status.storage.withinBudget) {
    btn.textContent = `Over ${status.storage.budgetFormatted} limit (${status.storage.totalFormatted})`;
    btn.className = 'status-alert danger';
    btn.onclick = () => navigate('system');
    return;
  }
  if (status?.kiwix && !status.kiwix.running) {
    btn.textContent = 'Kiwix engine offline';
    btn.className = 'status-alert warn';
    btn.onclick = () => navigate('wikis');
    return;
  }
  btn.className = 'status-alert hidden';
  btn.textContent = '';
  btn.onclick = null;
}

export async function refreshStatus() {
  try {
    appState.status = await api('/api/status');
    const st = appState.status.storage;
    const textEl = document.getElementById('sidebarBudgetText');
    const fillEl = document.getElementById('sidebarBudgetFill');
    if (textEl && st) {
      textEl.textContent = `${st.totalFormatted} / ${st.budgetFormatted || '700 MB'}`;
    }
    if (fillEl && st) {
      fillEl.style.width = `${Math.min(100, st.percentUsed || 0)}%`;
      fillEl.classList.toggle('over', !st.withinBudget);
    }
    syncStatusAlert(appState.status, false);
  } catch {
    syncStatusAlert(null, true);
  }
  return appState.status;
}

const ROUTES = {
  home: { load: () => import('./views/home.js').then((m) => m.renderHome), fullBleed: false },
  'field-guides': { load: () => import('./views/field-guides.js').then((m) => m.renderFieldGuides), fullBleed: false },
  ebooks: { load: () => import('./views/ebooks.js').then((m) => m.renderEbooks), fullBleed: false },
  wikis: { load: () => import('./views/wikis.js').then((m) => m.renderWikis), fullBleed: true },
  maps: { load: () => import('./views/maps.js').then((m) => m.renderMaps), fullBleed: true },
  translate: { load: () => import('./views/translate.js').then((m) => m.renderTranslate), fullBleed: false },
  encryption: { load: () => import('./views/encryption.js').then((m) => m.renderEncryption), fullBleed: false },
  personal: { load: () => import('./views/personal.js').then((m) => m.renderPersonal), fullBleed: false },
  utilities: { load: () => import('./views/utilities.js').then((m) => m.renderUtilities), fullBleed: false },
  'media-studio': { load: () => import('./views/media-studio.js').then((m) => m.renderMediaStudio), fullBleed: false },
  'pc-tools': { load: () => import('./views/pc-tools.js').then((m) => m.renderPcTools), fullBleed: false },
  system: { load: () => import('./views/system.js').then((m) => m.renderSystem), fullBleed: false },
};

const routeModuleCache = new Map();
function getRouteRenderer(route) {
  if (!routeModuleCache.has(route) && ROUTES[route]) {
    routeModuleCache.set(route, ROUTES[route].load());
  }
  return routeModuleCache.get(route);
}

// URL Hash Routing (U36) — preserves view, item ID, and query params across Refresh & Back/Forward
function buildHash(route, param) {
  let path = `#/${route}`;
  const qs = new URLSearchParams();
  if (param && typeof param === 'object') {
    if (route === 'field-guides' && param.guideId) path += `/${encodeURIComponent(param.guideId)}`;
    else if (route === 'ebooks' && param.bookId) path += `/${encodeURIComponent(param.bookId)}`;

    for (const [k, v] of Object.entries(param)) {
      if (v === undefined || v === null || v === '') continue;
      if ((route === 'field-guides' && k === 'guideId') || (route === 'ebooks' && k === 'bookId')) continue;
      if (typeof v === 'object') continue; // non-serializable transient objects (e.g. focusCity)
      qs.set(k, String(v));
    }
  }
  const qStr = qs.toString();
  return qStr ? `${path}?${qStr}` : path;
}

function parseHash(hashStr = window.location.hash) {
  const raw = String(hashStr || '').replace(/^#\/?/, '');
  if (!raw) return { route: 'home', param: null };
  const [pathPart, queryPart = ''] = raw.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const route = ROUTES[segs[0]] ? segs[0] : 'home';
  const param = {};
  if (segs[1]) {
    const id = decodeURIComponent(segs[1]);
    if (route === 'field-guides') param.guideId = id;
    else if (route === 'ebooks') param.bookId = id;
    else param.id = id;
  }
  if (queryPart) {
    const qs = new URLSearchParams(queryPart);
    for (const [k, v] of qs.entries()) param[k] = v;
  }
  return { route, param: Object.keys(param).length ? param : null };
}

export function replaceUrlState(route, param = null) {
  const nextHash = buildHash(route, param);
  if (window.location.hash !== nextHash) {
    history.replaceState(null, '', nextHash);
  }
}

let suppressHashEvent = false;

export async function navigate(route, param = null, opts = {}) {
  const target = ROUTES[route] ? route : 'home';
  if (!opts.fromHash) {
    const nextHash = buildHash(target, param);
    if (window.location.hash !== nextHash) {
      suppressHashEvent = true;
      window.location.hash = nextHash;
      setTimeout(() => {
        suppressHashEvent = false;
      }, 0);
    }
  }

  if (typeof appState.cleanup === 'function') {
    try {
      appState.cleanup();
    } catch {
      // ignore
    }
    appState.cleanup = null;
  }

  appState.route = target;
  appState.routeParam = param;

  const shell = document.getElementById('appShell');
  if (shell) shell.setAttribute('data-route', target);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === target);
  });

  const main = document.getElementById('mainView');
  main.classList.toggle('full-bleed', Boolean(ROUTES[target].fullBleed));
  main.scrollTop = 0;

  const ctx = {
    main,
    param,
    navigate,
    replaceUrlState,
    attachUnifiedSearch,
    api,
    apiCached,
    invalidateCache,
    loadVendor,
    toast,
    escapeHtml,
    refreshStatus,
    getStatus: () => appState.status,
    onCleanup: (fn) => {
      appState.cleanup = fn;
    },
  };

  try {
    const renderFn = await getRouteRenderer(target);
    await renderFn(ctx);
  } catch (err) {
    main.innerHTML = `<div class="card"><h3>Error loading section</h3><p class="muted">${escapeHtml(err.message)}</p></div>`;
  }
}

// Theme toggle
function updateThemeButton(theme) {
  const btn = document.getElementById('btnTheme');
  if (!btn) return;
  const isDark = theme === 'dark';
  btn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
  btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  btn.setAttribute('aria-label', btn.title);
}

function initTheme() {
  const saved = localStorage.getItem('ot_theme') === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeButton(saved);

  document.getElementById('btnTheme').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ot_theme', next);
    updateThemeButton(next);
    window.dispatchEvent(new CustomEvent('ot-theme-change', { detail: { theme: next } }));
  });
}

// Shared Unified Search Controller (used by Topbar Search AND Home Primary Search)
export function attachUnifiedSearch(input, dropdown, kbdHint) {
  let timer = null;
  let activeIndex = -1;
  let currentQuery = '';

  const getHits = () => Array.from(dropdown.querySelectorAll('.search-hit'));

  const syncKbdHint = () => {
    if (!kbdHint) return;
    kbdHint.classList.toggle('hidden', document.activeElement === input || input.value.length > 0);
  };

  const setActive = (index) => {
    const hits = getHits();
    if (hits.length === 0) {
      activeIndex = -1;
      return;
    }
    activeIndex = ((index % hits.length) + hits.length) % hits.length;
    hits.forEach((el, idx) => {
      const active = idx === activeIndex;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    hits[activeIndex].scrollIntoView({ block: 'nearest' });
  };

  const hide = () => {
    dropdown.classList.add('hidden');
    activeIndex = -1;
  };

  const activateHit = (btn) => {
    if (!btn) return;
    hide();
    input.blur();
    syncKbdHint();
    const kind = btn.dataset.hitKind;
    if (kind === 'field-guide') navigate('field-guides', { guideId: btn.dataset.hitId });
    else if (kind === 'ebook') navigate('ebooks', { bookId: btn.dataset.hitId });
    else if (kind === 'city') {
      const meta = JSON.parse(btn.dataset.hitMeta || '{}');
      navigate('maps', { focusCity: meta });
    } else if (kind === 'translate') navigate('translate', { query: currentQuery });
    else if (kind === 'wiki') navigate('wikis', { url: btn.dataset.hitHref });
  };

  const onKeydown = (e) => {
    const isOpen = !dropdown.classList.contains('hidden');
    if (e.key === 'Escape') {
      hide();
      input.blur();
      return;
    }
    if (!isOpen) return;
    const hits = getHits();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hits.length > 0) setActive(activeIndex < 0 ? 0 : activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hits.length > 0) setActive(activeIndex <= 0 ? hits.length - 1 : activeIndex - 1);
    } else if (e.key === 'Enter' && hits.length > 0) {
      e.preventDefault();
      activateHit(hits[activeIndex >= 0 ? activeIndex : 0]);
    }
  };

  const onOutsideClick = (e) => {
    if (!e.target.closest('.global-search-wrap') && !e.target.closest('.home-search-wrap')) {
      hide();
    }
  };

  input.addEventListener('keydown', onKeydown);
  input.addEventListener('focus', () => {
    syncKbdHint();
    if (input.value.trim().length >= 2 && dropdown.innerHTML.trim()) {
      dropdown.classList.remove('hidden');
    }
  });
  input.addEventListener('blur', syncKbdHint);
  document.addEventListener('click', onOutsideClick);

  input.addEventListener('input', () => {
    syncKbdHint();
    clearTimeout(timer);
    const q = input.value.trim();
    currentQuery = q;
    if (q.length < 2) {
      hide();
      return;
    }
    timer = setTimeout(async () => {
      try {
        const res = await api(`/api/search?q=${encodeURIComponent(q)}&limit=20`);
        if (input.value.trim() !== q) return;
        renderSearchResults(dropdown, res, activateHit, setActive);
        activeIndex = -1;
      } catch {
        hide();
      }
    }, 150);
  });

  return () => {
    clearTimeout(timer);
    document.removeEventListener('click', onOutsideClick);
  };
}

function initGlobalSearch() {
  const input = document.getElementById('globalSearchInput');
  const dropdown = document.getElementById('searchDropdown');
  const kbdHint = document.getElementById('searchKbdHint');
  attachUnifiedSearch(input, dropdown, kbdHint);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const homeInput = document.getElementById('homeSearchInput');
      const targetInput = appState.route === 'home' && homeInput ? homeInput : input;
      targetInput.focus();
      targetInput.select();
    }
  });
}

function renderSearchResults(dropdown, data, activateHit, setActive) {
  const local = data.local || [];
  const wikis = data.wikis || [];

  if (local.length === 0 && wikis.length === 0) {
    dropdown.innerHTML = `<div style="padding:12px;font-size:13px" class="muted">No offline matches for "${escapeHtml(data.query)}".</div>`;
    dropdown.classList.remove('hidden');
    return;
  }

  const groupOrder = ['field-guide', 'ebook', 'city', 'translate'];
  const grouped = new Map(groupOrder.map((k) => [k, []]));
  for (const hit of local) {
    (grouped.get(hit.kind) || grouped.get('translate')).push(hit);
  }

  let html = '';
  for (const kind of groupOrder) {
    const items = grouped.get(kind);
    if (!items || items.length === 0) continue;
    const meta = SEARCH_GROUP_META[kind];
    html += `<div class="search-section-title">${meta.section}</div>`;
    for (const hit of items) {
      html += `
        <button class="search-hit" role="option" aria-selected="false" data-hit-kind="${escapeHtml(hit.kind)}" data-hit-id="${escapeHtml(hit.docId)}" data-hit-meta='${escapeHtml(JSON.stringify(hit.meta || {}))}'>
          <div class="search-hit-title">
            <span class="search-hit-left">
              <span class="search-hit-icon">${meta.icon}</span>
              <span class="search-hit-name">${escapeHtml(hit.title)}</span>
            </span>
            <span class="search-hit-badge">${meta.label}</span>
          </div>
          <div class="search-hit-snippet">${hit.snippet || escapeHtml(hit.category || '')}</div>
        </button>`;
    }
  }

  if (wikis.length > 0) {
    const meta = SEARCH_GROUP_META.wiki;
    html += `<div class="search-section-title">${meta.section}</div>`;
    for (const w of wikis) {
      html += `
        <button class="search-hit" role="option" aria-selected="false" data-hit-kind="wiki" data-hit-href="${escapeHtml(w.href)}">
          <div class="search-hit-title">
            <span class="search-hit-left">
              <span class="search-hit-icon">${meta.icon}</span>
              <span class="search-hit-name">${escapeHtml(w.title)}</span>
            </span>
            <span class="search-hit-badge">${escapeHtml(w.zimTitle || meta.label)}</span>
          </div>
          <div class="search-hit-snippet">${escapeHtml(w.snippet || 'Open in wiki viewer')}</div>
        </button>`;
    }
  }

  dropdown.innerHTML = html;
  dropdown.classList.remove('hidden');

  dropdown.querySelectorAll('.search-hit').forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => setActive(idx));
    btn.addEventListener('click', () => activateHit(btn));
  });
}

function initNavigation() {
  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) navigate(navEl.dataset.nav);
  });
  document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
    btn.addEventListener(
      'mouseenter',
      () => {
        const target = btn.dataset.nav;
        if (ROUTES[target]) getRouteRenderer(target);
      },
      { passive: true }
    );
  });
  document.getElementById('btnCollapse').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
  });
  window.addEventListener('hashchange', () => {
    if (suppressHashEvent) return;
    const { route, param } = parseHash();
    navigate(route, param, { fromHash: true });
  });
}

async function boot() {
  initTheme();
  initNavigation();
  initGlobalSearch();
  const initial = parseHash();
  await Promise.all([refreshStatus(), navigate(initial.route, initial.param, { fromHash: true })]);
}

boot();
