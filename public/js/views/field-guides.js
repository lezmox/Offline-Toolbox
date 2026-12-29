const SVG = {
  search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  bookmark: (filled) =>
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  arrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  printer: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  checklist: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 7 2 2 4-4"/><path d="m3 17 2 2 4-4"/><line x1="13" y1="7" x2="21" y2="7"/><line x1="13" y1="12" x2="21" y2="12"/><line x1="13" y1="17" x2="21" y2="17"/></svg>`,
  check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  reset: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  x: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
};

const SCOPED_STYLES = `
  <style>
    .fg-tnum { font-variant-numeric: tabular-nums; }
    .fg-search-wrap { position: relative; width: 290px; max-width: 100%; }
    .fg-search-wrap .fg-search-icon {
      position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
      color: var(--text-muted); pointer-events: none; display: inline-flex;
    }
    .fg-search-wrap .input { padding-left: 34px; padding-right: 30px; }
    .fg-search-clear {
      position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
      background: none; border: none; color: var(--text-muted); cursor: pointer;
      width: 24px; height: 24px; border-radius: 6px; display: inline-flex;
      align-items: center; justify-content: center;
    }
    .fg-search-clear:hover { background: var(--surface-alt); color: var(--text); }
    .fg-bm-btn {
      width: 30px; height: 30px; border-radius: 7px; border: 1px solid transparent;
      background: transparent; color: var(--text-muted); cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .fg-bm-btn:hover { background: var(--surface-alt); border-color: var(--border); color: var(--text); }
    .fg-bm-btn.active { color: var(--accent); }
    .fg-detail-layout {
      display: grid; grid-template-columns: minmax(0, 1fr) 244px;
      gap: 20px; align-items: start; max-width: 1120px;
    }
    .fg-toc {
      position: sticky; top: 0; background: var(--surface);
      border: 1px solid var(--border); border-radius: var(--radius);
      padding: 14px; box-shadow: var(--shadow);
    }
    .fg-toc-title {
      font-size: 11px; font-weight: 700; letter-spacing: 0.08em;
      color: var(--text-muted); margin-bottom: 10px;
    }
    .fg-toc-link {
      display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
      width: 100%; text-align: left; background: none; border: none;
      padding: 6px 8px; border-radius: 6px; color: var(--text-muted);
      font-size: 12.5px; line-height: 1.35; cursor: pointer;
    }
    .fg-toc-link:hover { background: var(--surface-alt); color: var(--text); }
    .fg-step-item {
      display: flex; align-items: flex-start; gap: 12px; padding: 10px 12px;
      border: 1px solid var(--border); border-radius: 8px; margin-bottom: 8px;
      background: var(--surface); cursor: pointer; user-select: none;
      transition: background 0.12s, border-color 0.12s;
    }
    .fg-step-item:hover { background: var(--surface-alt); border-color: var(--accent); }
    .fg-step-item.checked { background: var(--surface-alt); border-color: var(--border); }
    .fg-step-box {
      width: 20px; height: 20px; border-radius: 5px; border: 1.5px solid var(--border);
      display: inline-flex; align-items: center; justify-content: center;
      flex-shrink: 0; margin-top: 2px; background: var(--surface); color: #ffffff;
    }
    .fg-step-item.checked .fg-step-box { background: var(--accent); border-color: var(--accent); }
    .fg-step-item.checked .fg-step-text { text-decoration: line-through; color: var(--text-muted); }
    .fg-warn-row { display: flex; align-items: flex-start; gap: 10px; }
    .fg-warn-icon { color: var(--danger); flex-shrink: 0; margin-top: 2px; display: inline-flex; }
    .fg-progress-track { height: 4px; background: var(--border); border-radius: 999px; overflow: hidden; }
    .fg-progress-fill { height: 100%; background: var(--accent); transition: width 0.18s ease; }
    @media (max-width: 960px) {
      .fg-detail-layout { grid-template-columns: 1fr; }
      .fg-toc { position: static; order: -1; }
    }
    @media print {
      .fg-detail-bar, .fg-toc, .fg-checklist-banner { display: none !important; }
      .fg-detail-layout { display: block !important; max-width: none !important; }
    }
  </style>
`;

export async function renderFieldGuides(ctx) {
  const [{ guides }, bmData] = await Promise.all([
    ctx.api('/api/field-guides'),
    ctx.api('/api/bookmarks').catch(() => ({ bookmarks: [] })),
  ]);

  const categories = ['All', 'Bookmarked', ...new Set(guides.map((g) => g.category))];
  const bookmarkedIds = new Set(
    (bmData.bookmarks || [])
      .filter((b) => b.kind === 'field-guide')
      .map((b) => b.target_id)
  );

  let selectedCategory = 'All';
  let searchQuery = '';
  let activeGuideId = ctx.param?.guideId || null;
  const checklistModeByGuide = new Map();
  const checkedStepsByGuide = new Map();

  function getCheckedSet(guideId) {
    if (!checkedStepsByGuide.has(guideId)) {
      checkedStepsByGuide.set(guideId, new Set());
    }
    return checkedStepsByGuide.get(guideId);
  }

  function countSteps(guide) {
    return (guide.sections || []).reduce((acc, s) => acc + (s.steps || []).length, 0);
  }

  async function toggleBookmark(guide) {
    try {
      const res = await ctx.api('/api/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({
          id: `field-guide:${guide.id}`,
          kind: 'field-guide',
          targetId: guide.id,
          title: guide.title,
          subtitle: guide.category,
        }),
      });
      if (res.bookmarked) {
        bookmarkedIds.add(guide.id);
        ctx.toast(`Bookmarked "${guide.title}"`);
      } else {
        bookmarkedIds.delete(guide.id);
        ctx.toast(`Removed bookmark for "${guide.title}"`);
      }
      return res.bookmarked;
    } catch (err) {
      ctx.toast(`Bookmark failed: ${err.message}`);
      return bookmarkedIds.has(guide.id);
    }
  }

  function matchesQuery(g, q) {
    if (!q) return true;
    const hay = [
      g.title,
      g.summary,
      g.category,
      g.urgency,
      ...(g.warnings || []),
      ...(g.sections || []).flatMap((s) => [s.heading, ...(s.steps || [])]),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  }

  function getFilteredGuides() {
    const q = searchQuery.trim().toLowerCase();
    return guides.filter((g) => {
      if (selectedCategory === 'Bookmarked' && !bookmarkedIds.has(g.id)) return false;
      if (selectedCategory !== 'All' && selectedCategory !== 'Bookmarked' && g.category !== selectedCategory) {
        return false;
      }
      return matchesQuery(g, q);
    });
  }

  function renderListShell() {
    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">Field Guides</h1>
          <span class="page-count">${guides.length}</span>
        </div>
        <div class="fg-search-wrap">
          <span class="fg-search-icon">${SVG.search}</span>
          <input
            type="search"
            id="fgSearchInput"
            class="input"
            placeholder="Filter guides, symptoms, steps..."
            value="${ctx.escapeHtml(searchQuery)}"
            aria-label="Filter field guides"
          />
          <button
            type="button"
            id="fgSearchClear"
            class="fg-search-clear ${searchQuery ? '' : 'hidden'}"
            title="Clear filter"
            aria-label="Clear filter"
          >${SVG.x}</button>
        </div>
      </div>

      <div id="fgPillsHost" class="pill-row"></div>
      <div id="fgResultsHost"></div>
    `;

    const searchInput = document.getElementById('fgSearchInput');
    const clearBtn = document.getElementById('fgSearchClear');

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      clearBtn.classList.toggle('hidden', !searchQuery);
      renderListResults();
    });

    clearBtn.addEventListener('click', () => {
      searchQuery = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderListResults();
      searchInput.focus();
    });

    renderListPills();
    renderListResults();
  }

  function renderListPills() {
    const host = document.getElementById('fgPillsHost');
    if (!host) return;
    host.innerHTML = categories
      .map((cat) => {
        const isActive = cat === selectedCategory;
        if (cat === 'Bookmarked') {
          return `
            <button class="pill ${isActive ? 'active' : ''}" data-cat="Bookmarked" style="display:inline-flex;align-items:center;gap:6px">
              ${SVG.bookmark(isActive || bookmarkedIds.size > 0)}
              <span>Bookmarked</span>
              <span class="fg-tnum" style="opacity:0.78">(${bookmarkedIds.size})</span>
            </button>`;
        }
        const count =
          cat === 'All' ? guides.length : guides.filter((g) => g.category === cat).length;
        return `
          <button class="pill ${isActive ? 'active' : ''}" data-cat="${ctx.escapeHtml(cat)}">
            ${ctx.escapeHtml(cat)} <span class="fg-tnum" style="opacity:0.72">(${count})</span>
          </button>`;
      })
      .join('');

    host.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.dataset.cat;
        renderListPills();
        renderListResults();
      });
    });
  }

  function renderListResults() {
    const host = document.getElementById('fgResultsHost');
    if (!host) return;
    const filtered = getFilteredGuides();

    if (filtered.length === 0) {
      host.innerHTML = `
        <div class="card" style="text-align:center;padding:36px 20px">
          <div style="font-weight:600;margin-bottom:6px">
            ${selectedCategory === 'Bookmarked' && !searchQuery.trim()
              ? 'No bookmarked field guides yet'
              : 'No matching field guides'}
          </div>
          <p class="muted" style="margin:0 0 14px;font-size:13.5px">
            ${selectedCategory === 'Bookmarked' && !searchQuery.trim()
              ? 'Bookmark high-priority protocols for rapid access.'
              : 'Try a different keyword or reset the active category filter.'}
          </p>
          <button class="btn btn-sm" id="btnResetGuideFilters">Show All Guides</button>
        </div>
      `;
      document.getElementById('btnResetGuideFilters').addEventListener('click', () => {
        selectedCategory = 'All';
        searchQuery = '';
        const inp = document.getElementById('fgSearchInput');
        if (inp) inp.value = '';
        document.getElementById('fgSearchClear')?.classList.add('hidden');
        renderListPills();
        renderListResults();
      });
      return;
    }

    const urgencyRank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    const sorted = [...filtered].sort(
      (a, b) => (urgencyRank[a.urgency] ?? 9) - (urgencyRank[b.urgency] ?? 9)
    );

    host.innerHTML = `
      <div class="hairline-panel">
        <table class="data-table">
          <thead>
            <tr>
              <th>Protocol</th>
              <th>Category</th>
              <th>Steps</th>
              <th>Priority</th>
              <th style="width:44px"></th>
            </tr>
          </thead>
          <tbody>
            ${sorted
              .map((g) => {
                const isBm = bookmarkedIds.has(g.id);
                const stepsTotal = countSteps(g);
                const urg = String(g.urgency || 'MEDIUM').toLowerCase();
                const urgText = urg === 'critical' ? 'Critical' : urg === 'high' ? 'High' : 'Reference';
                return `
                  <tr class="row-clickable" tabindex="0" data-open-guide="${ctx.escapeHtml(g.id)}">
                    <td>
                      <div style="font-weight:500">${ctx.escapeHtml(g.title)}</div>
                      <div class="muted" style="font-size:12px;margin-top:2px">${ctx.escapeHtml(g.summary)}</div>
                    </td>
                    <td class="muted" style="white-space:nowrap">${ctx.escapeHtml(g.category)}</td>
                    <td class="muted" style="white-space:nowrap">${stepsTotal}</td>
                    <td style="white-space:nowrap"><span class="badge badge-${urg}">${urgText}</span></td>
                    <td>
                      <button
                        type="button"
                        class="fg-bm-btn ${isBm ? 'active' : ''}"
                        data-toggle-bm="${ctx.escapeHtml(g.id)}"
                        title="${isBm ? 'Remove bookmark' : 'Bookmark guide'}"
                        aria-label="${isBm ? 'Remove bookmark' : 'Bookmark guide'}"
                        aria-pressed="${isBm}"
                      >${SVG.bookmark(isBm)}</button>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelectorAll('[data-open-guide]').forEach((row) => {
      const open = () => {
        activeGuideId = row.dataset.openGuide;
        ctx.replaceUrlState?.('field-guides', { guideId: activeGuideId });
        ctx.main.scrollTop = 0;
        render();
      };
      row.addEventListener('click', open);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    host.querySelectorAll('[data-toggle-bm]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const g = guides.find((x) => x.id === btn.dataset.toggleBm);
        if (!g) return;
        await toggleBookmark(g);
        renderListPills();
        renderListResults();
      });
    });
  }

  function renderDetail(g) {
    const isBm = bookmarkedIds.has(g.id);
    const checklistOn = Boolean(checklistModeByGuide.get(g.id));
    const checkedSet = getCheckedSet(g.id);
    const sections = g.sections || [];
    const totalSteps = countSteps(g);
    const doneSteps = checkedSet.size;
    const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="flex-between mb-2 fg-detail-bar" style="max-width:1120px">
        <nav class="breadcrumb" style="margin-bottom:0" aria-label="Breadcrumb">
          <button type="button" id="btnBackGuides">Field Guides</button>
          <span class="breadcrumb-sep">/</span>
          <span class="breadcrumb-current">${ctx.escapeHtml(g.category)}</span>
        </nav>
        <div class="flex-row">
          <button
            class="btn btn-sm ${checklistOn ? 'btn-primary' : ''}"
            id="btnToggleChecklist"
            title="Check off steps as you go"
            aria-pressed="${checklistOn}"
          >${SVG.checklist} ${checklistOn ? 'Checklist Mode: On' : 'Checklist Mode'}</button>
          ${checklistOn ? `<button class="btn btn-sm" id="btnResetSteps" ${doneSteps === 0 ? 'disabled' : ''}>${SVG.reset} Reset steps</button>` : ''}
          <button class="btn btn-sm" id="btnBookmarkGuide" aria-pressed="${isBm}">
            ${SVG.bookmark(isBm)} ${isBm ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button class="btn btn-sm" id="btnPrintGuide">${SVG.printer} Print</button>
        </div>
      </div>

      <div class="fg-detail-layout">
        <article class="card" style="min-width:0;padding:24px 26px">
          <div class="flex-row mb-2" style="gap:12px">
            <span class="badge badge-${ctx.escapeHtml((g.urgency || 'medium').toLowerCase())}">${ctx.escapeHtml(g.urgency)}</span>
            <span class="muted fg-tnum" style="font-size:12px">${ctx.escapeHtml(g.category)}</span>
            <span class="muted fg-tnum" style="font-size:12px">${ctx.escapeHtml(g.readTime)}</span>
            <span class="muted fg-tnum" style="font-size:12px">${totalSteps} steps</span>
          </div>

          <h1 class="page-title" style="margin-bottom:8px">${ctx.escapeHtml(g.title)}</h1>
          <p class="muted" style="margin:0 0 18px;font-size:14.5px;line-height:1.55">${ctx.escapeHtml(g.summary)}</p>

          ${
            checklistOn
              ? `
            <div class="fg-checklist-banner" style="background:var(--surface-alt);border:1px solid var(--border);border-radius:8px;padding:12px 14px;margin-bottom:18px">
              <div class="flex-between" style="margin-bottom:8px">
                <span style="font-size:13px;font-weight:600">Interactive Checklist — tap steps as you complete them</span>
                <span id="fgProgressLabel" class="mono fg-tnum" style="font-size:12px;color:var(--text-muted)">${doneSteps} / ${totalSteps} (${pct}%)</span>
              </div>
              <div class="fg-progress-track">
                <div id="fgProgressFill" class="fg-progress-fill" style="width:${pct}%"></div>
              </div>
            </div>`
              : ''
          }

          ${(g.warnings || [])
            .map(
              (w) => `
            <div class="callout-warn fg-warn-row">
              <span class="fg-warn-icon">${SVG.alert}</span>
              <div><strong>Critical Warning:</strong> ${ctx.escapeHtml(w)}</div>
            </div>`
            )
            .join('')}

          ${sections
            .map((sec, sIdx) => {
              const steps = sec.steps || [];
              const numLabel = String(sIdx + 1).padStart(2, '0');
              return `
            <section id="fg-sec-${sIdx}" style="margin-top:24px;scroll-margin-top:16px">
              <h2 style="font-size:17px;margin:0 0 12px;border-bottom:1px solid var(--border);padding-bottom:8px;display:flex;align-items:baseline;gap:8px">
                <span class="mono muted fg-tnum" style="font-size:12px">${numLabel}</span>
                <span>${ctx.escapeHtml(sec.heading)}</span>
              </h2>
              ${
                checklistOn
                  ? `
                <div role="list">
                  ${steps
                    .map((st, stIdx) => {
                      const key = `${sIdx}:${stIdx}`;
                      const checked = checkedSet.has(key);
                      return `
                    <div
                      class="fg-step-item ${checked ? 'checked' : ''}"
                      role="checkbox"
                      tabindex="0"
                      aria-checked="${checked}"
                      data-step-key="${key}"
                      data-sec-idx="${sIdx}"
                    >
                      <span class="fg-step-box">${checked ? SVG.check : ''}</span>
                      <span class="mono muted fg-tnum" style="font-size:12px;margin-top:2px;flex-shrink:0">${stIdx + 1}.</span>
                      <span class="fg-step-text" style="font-size:14px;line-height:1.55">${ctx.escapeHtml(st)}</span>
                    </div>`;
                    })
                    .join('')}
                </div>`
                  : `
                <ol style="padding-left:22px;line-height:1.68;margin:0;font-size:14.5px">
                  ${steps.map((st) => `<li style="margin-bottom:8px">${ctx.escapeHtml(st)}</li>`).join('')}
                </ol>`
              }
            </section>`;
            })
            .join('')}
        </article>

        <aside class="fg-toc" aria-label="Protocol contents">
          <div class="fg-toc-title">On This Protocol</div>
          <nav style="display:flex;flex-direction:column;gap:2px">
            ${sections
              .map((sec, sIdx) => {
                const steps = sec.steps || [];
                const secDone = steps.filter((_, stIdx) => checkedSet.has(`${sIdx}:${stIdx}`)).length;
                return `
              <button type="button" class="fg-toc-link" data-jump-sec="fg-sec-${sIdx}">
                <span><span class="mono fg-tnum" style="opacity:0.65;margin-right:5px">${String(sIdx + 1).padStart(2, '0')}</span>${ctx.escapeHtml(sec.heading)}</span>
                ${
                  checklistOn
                    ? `<span class="mono fg-tnum" data-toc-progress="${sIdx}" style="font-size:11px;flex-shrink:0;color:${secDone === steps.length && steps.length > 0 ? 'var(--accent)' : 'var(--text-muted)'}">${secDone}/${steps.length}</span>`
                    : ''
                }
              </button>`;
              })
              .join('')}
          </nav>
          ${
            (g.warnings || []).length
              ? `<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);font-size:12px;color:var(--danger);display:flex;align-items:center;gap:6px">
                  ${SVG.alert} <span class="fg-tnum">${g.warnings.length} critical ${g.warnings.length === 1 ? 'warning' : 'warnings'}</span>
                </div>`
              : ''
          }
        </aside>
      </div>
    `;

    document.getElementById('btnBackGuides').addEventListener('click', () => {
      activeGuideId = null;
      ctx.main.scrollTop = 0;
      render();
    });

    document.getElementById('btnPrintGuide').addEventListener('click', () => window.print());

    document.getElementById('btnBookmarkGuide').addEventListener('click', async () => {
      await toggleBookmark(g);
      renderDetail(g);
    });

    document.getElementById('btnToggleChecklist').addEventListener('click', () => {
      checklistModeByGuide.set(g.id, !checklistOn);
      renderDetail(g);
    });

    const resetBtn = document.getElementById('btnResetSteps');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        checkedSet.clear();
        renderDetail(g);
      });
    }

    ctx.main.querySelectorAll('[data-jump-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.jumpSec);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (checklistOn) {
      const updateChecklistChrome = (secIdx) => {
        const nowDone = checkedSet.size;
        const nowPct = totalSteps > 0 ? Math.round((nowDone / totalSteps) * 100) : 0;
        const lbl = document.getElementById('fgProgressLabel');
        const fill = document.getElementById('fgProgressFill');
        const rBtn = document.getElementById('btnResetSteps');
        if (lbl) lbl.textContent = `${nowDone} / ${totalSteps} (${nowPct}%)`;
        if (fill) fill.style.width = `${nowPct}%`;
        if (rBtn) rBtn.disabled = nowDone === 0;

        const secSteps = (sections[secIdx]?.steps || []).length;
        const secDone = (sections[secIdx]?.steps || []).filter((_, i) =>
          checkedSet.has(`${secIdx}:${i}`)
        ).length;
        const tocBadge = ctx.main.querySelector(`[data-toc-progress="${secIdx}"]`);
        if (tocBadge) {
          tocBadge.textContent = `${secDone}/${secSteps}`;
          tocBadge.style.color =
            secDone === secSteps && secSteps > 0 ? 'var(--accent)' : 'var(--text-muted)';
        }
      };

      const toggleStepEl = (el) => {
        const key = el.dataset.stepKey;
        const secIdx = Number(el.dataset.secIdx);
        if (checkedSet.has(key)) {
          checkedSet.delete(key);
          el.classList.remove('checked');
          el.setAttribute('aria-checked', 'false');
          el.querySelector('.fg-step-box').innerHTML = '';
        } else {
          checkedSet.add(key);
          el.classList.add('checked');
          el.setAttribute('aria-checked', 'true');
          el.querySelector('.fg-step-box').innerHTML = SVG.check;
        }
        updateChecklistChrome(secIdx);
      };

      ctx.main.querySelectorAll('[data-step-key]').forEach((el) => {
        el.addEventListener('click', () => toggleStepEl(el));
        el.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            toggleStepEl(el);
          }
        });
      });
    }
  }

  function render() {
    if (activeGuideId) {
      const g = guides.find((x) => x.id === activeGuideId);
      if (g) return renderDetail(g);
      activeGuideId = null;
    }
    renderListShell();
  }

  render();
}
