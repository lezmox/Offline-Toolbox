// Home — Utilitarian Command Console (single focal search, 1-click emergency protocols, deep workstation shortcuts)

const URGENCY_RANK = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

function urgencyLabel(u) {
  const up = String(u || '').toUpperCase();
  if (up === 'CRITICAL') return { text: 'Critical', cls: 'badge-critical' };
  if (up === 'HIGH') return { text: 'High', cls: 'badge-high' };
  return { text: 'Reference', cls: 'badge-medium' };
}

export async function renderHome(ctx) {
  const [statusRes, guidesRes, bookmarksRes] = await Promise.all([
    ctx.refreshStatus(),
    ctx.apiCached('/api/field-guides', 60000).catch(() => ({ guides: [] })),
    ctx.api('/api/bookmarks').catch(() => ({ bookmarks: [] })),
  ]);

  const status = statusRes || {};
  const counts = status.counts || {};
  const kiwix = status.kiwix || {};
  const vault = status.vault || { initialized: false, unlocked: false, itemCount: 0 };
  const guides = Array.isArray(guidesRes?.guides) ? guidesRes.guides : [];
  const bookmarks = Array.isArray(bookmarksRes?.bookmarks) ? bookmarksRes.bookmarks : [];

  const priorityGuides = [...guides]
    .sort((a, b) => (URGENCY_RANK[a.urgency] ?? 9) - (URGENCY_RANK[b.urgency] ?? 9))
    .slice(0, 6);

  const vaultActionLabel = !vault.initialized
    ? 'Set up encrypted vault'
    : vault.unlocked
    ? `Open vault (${vault.itemCount})`
    : `Unlock vault (${vault.itemCount})`;

  const vaultMeta = !vault.initialized
    ? 'Uninitialized'
    : vault.unlocked
    ? 'Unlocked'
    : 'Locked';

  const indexedTotal = Number(status.index?.total || 0).toLocaleString();

  ctx.main.innerHTML = `
    <div class="home-header">
      <h1 class="page-title">Offline Toolbox</h1>
      <div class="home-telemetry">
        <button type="button" data-nav="wikis">
          ${kiwix.running ? `<strong>${kiwix.zims?.length || 0}</strong> wikis online` : `<span class="state-warn">Kiwix offline</span>`}
        </button>
        <button type="button" data-nav="ebooks"><strong>${counts.ebooks || 0}</strong> books</button>
        <button type="button" data-nav="maps"><strong>${Number(status.index?.byKind?.city || 0).toLocaleString()}</strong> cities</button>
        <button type="button" data-nav="system"><strong>${indexedTotal}</strong> indexed</button>
      </div>
    </div>

    <div class="home-search-wrap">
      <span class="global-search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="7.5"/>
          <path d="M20 20l-3.8-3.8"/>
        </svg>
      </span>
      <input
        type="search"
        id="homeSearchInput"
        class="home-search-input"
        placeholder="Search Wikipedia, medical manuals, field guides, books, or world cities"
        autocomplete="off"
        aria-label="Search offline archive"
        aria-autocomplete="list"
        aria-controls="homeSearchDropdown"
      />
      <kbd class="kbd-hint" id="homeSearchKbd">Ctrl+K</kbd>
      <div class="search-dropdown hidden" id="homeSearchDropdown" role="listbox"></div>
    </div>

    <div class="home-workbench">
      <section>
        <div class="section-head">
          <h2>Emergency protocols</h2>
          <button type="button" class="text-link" data-nav="field-guides">All ${guides.length} guides</button>
        </div>
        <div class="hairline-panel">
          ${priorityGuides
            .map((g) => {
              const badge = urgencyLabel(g.urgency);
              return `
                <button type="button" class="list-row" data-open-guide="${ctx.escapeHtml(g.id)}">
                  <div class="list-row-main">
                    <div class="list-row-title">${ctx.escapeHtml(g.title)}</div>
                    <div class="list-row-sub">${ctx.escapeHtml(g.category)}</div>
                  </div>
                  <span class="badge ${badge.cls}">${badge.text}</span>
                </button>`;
            })
            .join('')}
        </div>
      </section>

      <div style="display:flex;flex-direction:column;gap:24px">
        ${
          bookmarks.length > 0
            ? `<section>
                <div class="section-head">
                  <h2>Pinned bookmarks</h2>
                  <span class="muted tabular" style="font-size:12px">${bookmarks.length}</span>
                </div>
                <div class="hairline-panel">
                  ${bookmarks
                    .slice(0, 6)
                    .map(
                      (b) => `
                    <button type="button" class="list-row" data-bm-kind="${ctx.escapeHtml(b.kind)}" data-bm-target="${ctx.escapeHtml(b.target_id)}">
                      <div class="list-row-main">
                        <div class="list-row-title">${ctx.escapeHtml(b.title)}</div>
                        ${b.subtitle ? `<div class="list-row-sub">${ctx.escapeHtml(b.subtitle)}</div>` : ''}
                      </div>
                      <span class="list-row-meta">${b.kind === 'field-guide' ? 'Guide' : b.kind === 'ebook' ? 'Book' : 'Wiki'}</span>
                    </button>`
                    )
                    .join('')}
                </div>
              </section>`
            : ''
        }

        <section>
          <div class="section-head">
            <h2>Direct workstation tasks</h2>
          </div>
          <div class="hairline-panel">
            <button type="button" class="list-row" data-deep="media-studio" data-mode="cut-lossless">
              <div class="list-row-main">
                <div class="list-row-title">Lossless video cut</div>
                <div class="list-row-sub">Trim MP4, MKV, or MOV without re-encoding</div>
              </div>
              <span class="list-row-meta">FFmpeg</span>
            </button>
            <button type="button" class="list-row" data-deep="pc-tools" data-tab="pdf">
              <div class="list-row-main">
                <div class="list-row-title">Merge or split PDF</div>
                <div class="list-row-sub">Combine files, extract pages, or scrub metadata</div>
              </div>
              <span class="list-row-meta">PDF</span>
            </button>
            <button type="button" class="list-row" data-deep="pc-tools" data-tab="images">
              <div class="list-row-main">
                <div class="list-row-title">Convert images and strip EXIF</div>
                <div class="list-row-sub">Batch WebP/JPEG resize with GPS removal</div>
              </div>
              <span class="list-row-meta">Images</span>
            </button>
            <button type="button" class="list-row" data-nav="encryption">
              <div class="list-row-main">
                <div class="list-row-title">${ctx.escapeHtml(vaultActionLabel)}</div>
                <div class="list-row-sub">AES-256-GCM local file and note store</div>
              </div>
              <span class="list-row-meta">${vaultMeta}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  `;

  const detachSearch = ctx.attachUnifiedSearch(
    document.getElementById('homeSearchInput'),
    document.getElementById('homeSearchDropdown'),
    document.getElementById('homeSearchKbd')
  );
  ctx.onCleanup(detachSearch);

  ctx.main.querySelectorAll('[data-open-guide]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.navigate('field-guides', { guideId: btn.dataset.openGuide }));
  });

  ctx.main.querySelectorAll('[data-deep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const route = btn.dataset.deep;
      const param = {};
      if (btn.dataset.mode) param.mode = btn.dataset.mode;
      if (btn.dataset.tab) param.tab = btn.dataset.tab;
      ctx.navigate(route, param);
    });
  });

  ctx.main.querySelectorAll('[data-bm-kind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.bmKind;
      const targetId = btn.dataset.bmTarget;
      if (kind === 'field-guide') ctx.navigate('field-guides', { guideId: targetId });
      else if (kind === 'ebook') ctx.navigate('ebooks', { bookId: targetId });
      else if (kind === 'wiki') ctx.navigate('wikis', { url: targetId });
      else ctx.navigate(kind || 'home');
    });
  });
}
