const SVG = {
  search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  arrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  reload: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
  external: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  x: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  globe: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>`,
  medical: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
  food: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  water: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  knots: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  book: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
};

function getZimIcon(name) {
  return SVG[name] || SVG.book;
}

function formatArchiveSize(bytes, fallbackMb) {
  const b = Number(bytes) || 0;
  if (b >= 1_000_000_000) return `${(b / 1_000_000_000).toFixed(2)} GB`;
  if (b > 0) return `${(b / 1_000_000).toFixed(1)} MB`;
  return `${Number(fallbackMb || 0).toFixed(1)} MB`;
}

function extractSlugFromUrl(url) {
  const m = String(url || '').match(/\/kiwix\/content\/([^/?#]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

const SCOPED_STYLES = `
  <style>
    .wk-tnum { font-variant-numeric: tabular-nums; }
    .wk-hub-scroll { flex: 1; overflow-y: auto; padding: 24px 28px; }
    .wk-hub-inner { max-width: 1140px; margin: 0 auto; }
    .wk-icon-chip {
      width: 34px; height: 34px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface-alt);
      color: var(--text); display: inline-flex; align-items: center;
      justify-content: center; flex-shrink: 0;
    }
    .wk-result-row {
      display: block; width: 100%; text-align: left;
      background: var(--surface); border: none; border-bottom: 1px solid var(--border);
      padding: 13px 16px; cursor: pointer; color: var(--text);
      transition: background 0.12s;
    }
    .wk-result-row:last-child { border-bottom: none; }
    .wk-result-row:hover { background: var(--surface-alt); }
    .wk-warn-row { display: flex; align-items: flex-start; gap: 10px; }
    .wk-warn-icon { color: var(--danger); flex-shrink: 0; margin-top: 2px; display: inline-flex; }
    .wk-search-bar {
      display: flex; gap: 10px; align-items: center; flex-wrap: wrap;
    }
    .wk-search-input-wrap { position: relative; flex: 1; min-width: 240px; }
    .wk-search-input-wrap .wk-search-icon {
      position: absolute; left: 11px; top: 50%; transform: translateY(-50%);
      color: var(--text-muted); pointer-events: none; display: inline-flex;
    }
    .wk-search-input-wrap .input { padding-left: 34px; }
  </style>
`;

export async function renderWikis(ctx) {
  let status = await ctx.api('/api/wikis');
  let activeUrl = ctx.param?.url || null;
  let hubQuery = '';
  let hubScope = '';
  let hubResults = [];
  let hubSearched = false;
  let hubLoading = false;

  function renderOffline() {
    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="wk-hub-scroll">
        <div style="max-width:740px">
          <h1 class="page-title">Offline Wikis</h1>
          <p class="page-subtitle">Local Kiwix ZIM knowledge archives.</p>
          <div class="callout-warn wk-warn-row mt-2">
            <span class="wk-warn-icon">${SVG.alert}</span>
            <div><strong>Kiwix Engine Offline:</strong> ${ctx.escapeHtml(status.error || 'No ZIM archives loaded yet.')}</div>
          </div>
          <p class="muted" style="line-height:1.6;font-size:14px">
            Drop any <code>.zim</code> file into <code>data/zims/</code> (or run <code>npm run setup</code> to install Wikipedia Top 50K and core survival ZIM archives), then start the engine below.
          </p>
          <button class="btn btn-primary mt-1" id="btnReloadKiwix">${SVG.reload} Start Kiwix Engine</button>
        </div>
      </div>
    `;
    document.getElementById('btnReloadKiwix').addEventListener('click', async () => {
      try {
        const r = await ctx.api('/api/wikis/reload', { method: 'POST' });
        status = r.status || (await ctx.api('/api/wikis'));
        if (r.restarted) {
          ctx.toast('Kiwix engine started');
          await ctx.refreshStatus();
          render();
        } else {
          ctx.toast(status.error || 'Could not start Kiwix');
          renderOffline();
        }
      } catch (err) {
        ctx.toast(`Reload failed: ${err.message}`);
      }
    });
  }

  function renderHubResults() {
    const host = document.getElementById('wkSearchResultsHost');
    if (!host) return;

    if (hubLoading) {
      host.innerHTML = `
        <div class="card mb-2" style="padding:18px;font-size:13.5px">
          <span class="muted">Searching local ZIM archives for "${ctx.escapeHtml(hubQuery)}"...</span>
        </div>
      `;
      return;
    }

    if (!hubSearched) {
      host.innerHTML = '';
      return;
    }

    if (hubResults.length === 0) {
      host.innerHTML = `
        <div class="card mb-2" style="padding:22px">
          <div class="flex-between">
            <div>
              <div style="font-weight:600;margin-bottom:4px">No articles found for "${ctx.escapeHtml(hubQuery)}"</div>
              <div class="muted" style="font-size:13px">Try broader keywords, switch archive scope to All Archives, or run Kiwix's full index search.</div>
            </div>
            <div class="flex-row">
              <button class="btn btn-sm" id="btnKiwixFallbackSearch">Open Kiwix Search</button>
              <button class="btn btn-sm" id="btnClearHubSearch">${SVG.x} Clear</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('btnKiwixFallbackSearch').addEventListener('click', () => {
        const params = new URLSearchParams({ pattern: hubQuery });
        if (hubScope) params.set('content', hubScope);
        activeUrl = `/kiwix/search?${params.toString()}`;
        render();
      });
      document.getElementById('btnClearHubSearch').addEventListener('click', () => {
        hubQuery = '';
        hubResults = [];
        hubSearched = false;
        const inp = document.getElementById('wkHubSearchInput');
        if (inp) inp.value = '';
        renderHubResults();
      });
      return;
    }

    host.innerHTML = `
      <div class="card mb-2" style="padding:0;overflow:hidden">
        <div class="flex-between" style="padding:11px 16px;background:var(--surface-alt);border-bottom:1px solid var(--border)">
          <span class="wk-tnum" style="font-size:12.5px;font-weight:600">
            ${hubResults.length} ${hubResults.length === 1 ? 'result' : 'results'} for "${ctx.escapeHtml(hubQuery)}"
          </span>
          <button class="btn btn-sm" id="btnClearHubSearch">${SVG.x} Clear</button>
        </div>
        <div>
          ${hubResults
            .map(
              (r, idx) => `
            <button type="button" class="wk-result-row" data-open-result="${idx}">
              <div class="flex-between" style="margin-bottom:4px;align-items:baseline">
                <span style="font-size:14.5px;font-weight:600">${ctx.escapeHtml(r.title)}</span>
                <span class="badge badge-low" style="flex-shrink:0">${ctx.escapeHtml(r.zimTitle || r.zimSlug || 'Wiki')}</span>
              </div>
              ${r.snippet ? `<div class="muted" style="font-size:13px;line-height:1.45">${ctx.escapeHtml(r.snippet)}</div>` : ''}
            </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    document.getElementById('btnClearHubSearch').addEventListener('click', () => {
      hubQuery = '';
      hubResults = [];
      hubSearched = false;
      const inp = document.getElementById('wkHubSearchInput');
      if (inp) inp.value = '';
      renderHubResults();
    });

    host.querySelectorAll('[data-open-result]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = hubResults[Number(btn.dataset.openResult)];
        if (!item) return;
        activeUrl = item.href;
        render();
      });
    });
  }

  async function runHubSearch() {
    const input = document.getElementById('wkHubSearchInput');
    const scopeEl = document.getElementById('wkHubScopeSelect');
    hubQuery = (input ? input.value : hubQuery).trim();
    hubScope = scopeEl ? scopeEl.value : hubScope;

    if (!hubQuery) {
      hubResults = [];
      hubSearched = false;
      renderHubResults();
      return;
    }

    hubLoading = true;
    hubSearched = true;
    renderHubResults();

    try {
      const params = new URLSearchParams({ q: hubQuery });
      if (hubScope) params.set('book', hubScope);
      const data = await ctx.api(`/api/wikis/search?${params.toString()}`);
      hubResults = data.results || [];
    } catch (err) {
      hubResults = [];
      ctx.toast(`Wiki search failed: ${err.message}`);
    } finally {
      hubLoading = false;
      renderHubResults();
    }
  }

  function renderHub() {
    const zims = status.zims || [];
    const totalBytes = zims.reduce((acc, z) => acc + (Number(z.bytes) || 0), 0);

    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="wk-hub-scroll">
        <div class="wk-hub-inner">
          <div class="page-header">
            <div class="page-title-row">
              <h1 class="page-title">Offline Wikis</h1>
              <span class="page-count">${zims.length} archives (${formatArchiveSize(totalBytes, 0)})</span>
            </div>
            <div class="flex-row">
              <button class="btn btn-sm" id="btnReloadZims">${SVG.reload} Reload</button>
              <button class="btn btn-sm" id="btnOpenKiwixIndex">Kiwix index</button>
            </div>
          </div>

          <div class="card mb-2" style="padding:14px 16px">
            <div class="wk-search-bar">
              <div class="wk-search-input-wrap">
                <span class="wk-search-icon">${SVG.search}</span>
                <input
                  type="search"
                  id="wkHubSearchInput"
                  class="input"
                  placeholder="Search Wikipedia, medical, water, food preservation, knots..."
                  value="${ctx.escapeHtml(hubQuery)}"
                  aria-label="Search offline wikis"
                />
              </div>
              <select id="wkHubScopeSelect" class="select" style="width:220px;max-width:100%" aria-label="Archive scope">
                <option value="" ${hubScope === '' ? 'selected' : ''}>All Archives (${zims.length})</option>
                ${zims
                  .map(
                    (z) =>
                      `<option value="${ctx.escapeHtml(z.slug)}" ${hubScope === z.slug ? 'selected' : ''}>${ctx.escapeHtml(z.title)}</option>`
                  )
                  .join('')}
              </select>
              <button class="btn btn-primary" id="btnHubSearch">Search</button>
            </div>
          </div>

          <div id="wkSearchResultsHost"></div>

          <div class="flex-between mb-2" style="margin-top:20px">
            <h2 style="margin:0;font-size:15px;font-weight:600">Loaded Archives</h2>
            <span class="muted wk-tnum" style="font-size:12.5px">Select an archive to browse or search directly</span>
          </div>

          <div class="grid-3">
            ${zims
              .map(
                (z) => `
              <article class="card card-clickable" data-launch-zim="${ctx.escapeHtml(z.url)}" style="display:flex;flex-direction:column">
                <div class="flex-between" style="flex-wrap:nowrap">
                  <div class="flex-row" style="gap:10px">
                    <span class="wk-icon-chip">${getZimIcon(z.icon)}</span>
                    <span class="badge badge-low">${ctx.escapeHtml(z.category || 'Wiki')}</span>
                  </div>
                  <span class="muted mono wk-tnum" style="font-size:12px">${formatArchiveSize(z.bytes, z.mb)}</span>
                </div>
                <h3 style="margin:12px 0 6px;font-size:16px;letter-spacing:-0.01em">${ctx.escapeHtml(z.title)}</h3>
                <p class="muted" style="margin:0 0 14px;font-size:13px;line-height:1.5;flex:1">${ctx.escapeHtml(z.description || '')}</p>
                <div class="flex-between" style="border-top:1px solid var(--border);padding-top:10px">
                  <button type="button" class="btn btn-sm" data-scope-zim="${ctx.escapeHtml(z.slug)}">${SVG.search} Search</button>
                  <span style="font-size:12.5px;font-weight:600;color:var(--accent);display:inline-flex;align-items:center;gap:4px">
                    Open Archive ${SVG.arrowRight}
                  </span>
                </div>
              </article>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnOpenKiwixIndex').addEventListener('click', () => {
      activeUrl = '/kiwix/';
      render();
    });

    document.getElementById('btnReloadZims').addEventListener('click', async () => {
      try {
        const r = await ctx.api('/api/wikis/reload', { method: 'POST' });
        status = r.status || (await ctx.api('/api/wikis'));
        await ctx.refreshStatus();
        ctx.toast(r.restarted ? 'Kiwix archives reloaded' : status.error || 'Reload completed');
        render();
      } catch (err) {
        ctx.toast(`Reload failed: ${err.message}`);
      }
    });

    document.getElementById('btnHubSearch').addEventListener('click', runHubSearch);
    document.getElementById('wkHubSearchInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runHubSearch();
      }
    });
    document.getElementById('wkHubScopeSelect').addEventListener('change', (e) => {
      hubScope = e.target.value;
      if (hubSearched && hubQuery) runHubSearch();
    });

    ctx.main.querySelectorAll('[data-launch-zim]').forEach((card) => {
      card.addEventListener('click', () => {
        activeUrl = card.dataset.launchZim;
        render();
      });
    });

    ctx.main.querySelectorAll('[data-scope-zim]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        hubScope = btn.dataset.scopeZim;
        const scopeSel = document.getElementById('wkHubScopeSelect');
        if (scopeSel) scopeSel.value = hubScope;
        const inp = document.getElementById('wkHubSearchInput');
        if (inp) {
          inp.focus();
          inp.select();
        }
      });
    });

    renderHubResults();
  }

  function renderViewer() {
    const zims = status.zims || [];
    const currentSlug = extractSlugFromUrl(activeUrl);

    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="wiki-shell" style="flex:1;min-height:0">
        <div class="wiki-toolbar">
          <button class="btn btn-sm" id="btnBackWikiHub">${SVG.arrowLeft} Wiki Hub</button>
          <select id="wikiArchiveSelect" class="select" style="width:260px;max-width:42vw;padding:5px 10px;font-size:12.5px" aria-label="Switch wiki archive">
            <option value="/kiwix/" ${!currentSlug ? 'selected' : ''}>Kiwix Library Index</option>
            ${zims
              .map(
                (z) =>
                  `<option value="${ctx.escapeHtml(z.url)}" data-slug="${ctx.escapeHtml(z.slug)}" ${currentSlug === z.slug ? 'selected' : ''}>${ctx.escapeHtml(z.title)} (${formatArchiveSize(z.bytes, z.mb)})</option>`
              )
              .join('')}
          </select>

          <div class="flex-row" style="gap:6px;flex:1;min-width:200px;max-width:360px">
            <input
              type="search"
              id="wikiViewerSearch"
              class="input"
              style="padding:5px 10px;font-size:12.5px"
              placeholder="Search inside wikis..."
              aria-label="Search inside wikis"
            />
            <button class="btn btn-primary btn-sm" id="btnWikiViewerSearch">Search</button>
          </div>

          <div class="flex-row" style="margin-left:auto;gap:6px">
            <button class="btn btn-sm" id="btnWikiReload" title="Reload current page">${SVG.reload} Reload</button>
            <button class="btn btn-sm" id="btnWikiNewTab" title="Open current page in new tab">${SVG.external} Open in New Tab</button>
          </div>
        </div>
        <iframe id="wikiFrame" class="wiki-frame" src="${ctx.escapeHtml(activeUrl)}" title="Offline Kiwix Wiki Viewer"></iframe>
      </div>
    `;

    const frame = document.getElementById('wikiFrame');
    const selectEl = document.getElementById('wikiArchiveSelect');
    const searchEl = document.getElementById('wikiViewerSearch');

    function getCurrentFrameUrl() {
      try {
        const loc = frame.contentWindow?.location;
        if (loc && loc.pathname && loc.pathname.startsWith('/kiwix')) {
          return `${loc.pathname}${loc.search}${loc.hash}`;
        }
      } catch {
        // fallback to tracked URL
      }
      return activeUrl || '/kiwix/';
    }

    frame.addEventListener('load', () => {
      const liveUrl = getCurrentFrameUrl();
      activeUrl = liveUrl;
      const slug = extractSlugFromUrl(liveUrl);
      const matchOpt = Array.from(selectEl.options).find((o) => o.dataset.slug === slug);
      if (matchOpt) selectEl.value = matchOpt.value;
      else if (!slug) selectEl.value = '/kiwix/';
    });

    document.getElementById('btnBackWikiHub').addEventListener('click', () => {
      activeUrl = null;
      render();
    });

    selectEl.addEventListener('change', () => {
      activeUrl = selectEl.value;
      frame.src = activeUrl;
    });

    const runViewerSearch = () => {
      const q = searchEl.value.trim();
      if (!q) return;
      activeUrl = `/kiwix/search?pattern=${encodeURIComponent(q)}`;
      frame.src = activeUrl;
    };

    document.getElementById('btnWikiViewerSearch').addEventListener('click', runViewerSearch);
    searchEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runViewerSearch();
      }
    });

    document.getElementById('btnWikiReload').addEventListener('click', () => {
      try {
        frame.contentWindow.location.reload();
      } catch {
        frame.src = getCurrentFrameUrl();
      }
    });

    document.getElementById('btnWikiNewTab').addEventListener('click', () => {
      window.open(getCurrentFrameUrl(), '_blank', 'noopener');
    });
  }

  function render() {
    if (!status.running) return renderOffline();
    if (activeUrl) return renderViewer();
    return renderHub();
  }

  render();
}
