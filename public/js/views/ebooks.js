const SVG = {
  search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  arrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  bookmark: (filled) =>
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  list: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  chevronUp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>`,
  chevronDown: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
  x: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
};

const READER_PREFS_KEY = 'ot_reader_prefs';
const PAGE_SIZE = 45000;
const MAX_MATCHES = 2000;

function loadReaderPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(READER_PREFS_KEY) || '{}');
    return {
      fontSize: Math.min(26, Math.max(12, Number(raw.fontSize) || 16)),
      fontFamily: raw.fontFamily === 'sans' ? 'sans' : 'serif',
    };
  } catch {
    return { fontSize: 16, fontFamily: 'serif' };
  }
}

function saveReaderPrefs(prefs) {
  try {
    localStorage.setItem(READER_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

function loadBookPos(bookId) {
  try {
    const raw = localStorage.getItem(`ot_reader_pos_${bookId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.page === 'number') return parsed;
  } catch {
    // ignore
  }
  return null;
}

function saveBookPos(bookId, pos) {
  try {
    localStorage.setItem(`ot_reader_pos_${bookId}`, JSON.stringify(pos));
  } catch {
    // ignore
  }
}

function formatSize(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1000))} KB`;
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function detectChapters(text) {
  const explicit = [];
  const allCapsFallback = [];
  const lines = text.split(/\r?\n/);
  let offset = 0;
  let prevBlank = true;

  const structuralRe =
    /^(?:CHAPTER|PART|SECTION|BOOK|APPENDIX|LESSON|UNIT|VOLUME|PROLOGUE|EPILOGUE|INTRODUCTION|PREFACE)\b(?:[\s.:–—-].{0,90})?$/i;
  const markdownRe = /^#{1,3}\s+(.{2,100})$/;
  const romanRe = /^(?:[IVXLCDM]{1,6})[.)]\s+[A-Z][A-Za-z0-9\s,'\-:&()]{2,88}$/;
  const capsRe = /^[A-Z][A-Z0-9\s,'\-:&().]{4,68}$/;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const nextBlank = i + 1 >= lines.length || lines[i + 1].trim() === '';

    if (trimmed.length >= 3 && trimmed.length <= 110) {
      const mdMatch = trimmed.match(markdownRe);
      if (mdMatch) {
        explicit.push({ title: mdMatch[1].trim(), offset });
      } else if (structuralRe.test(trimmed) && !/[;!?]$/.test(trimmed)) {
        explicit.push({ title: trimmed.replace(/\s+/g, ' '), offset });
      } else if (romanRe.test(trimmed) && prevBlank) {
        explicit.push({ title: trimmed.replace(/\s+/g, ' '), offset });
      } else if (
        prevBlank &&
        nextBlank &&
        capsRe.test(trimmed) &&
        /[A-Z]{3}/.test(trimmed) &&
        !/PROJECT GUTENBERG|END OF THIS|START OF THIS|TRANSCRIBER/i.test(trimmed)
      ) {
        allCapsFallback.push({ title: trimmed.replace(/\s+/g, ' '), offset });
      }
    }

    prevBlank = trimmed === '';
    // Account for \n or \r\n reliably by finding actual newline length in text
    offset += raw.length;
    if (text[offset] === '\r' && text[offset + 1] === '\n') offset += 2;
    else if (text[offset] === '\n' || text[offset] === '\r') offset += 1;
  }

  const chosen = explicit.length >= 2 ? explicit : explicit.concat(allCapsFallback);
  const deduped = [];
  let lastOffset = -200;
  for (const ch of chosen) {
    if (ch.offset - lastOffset < 80) continue;
    deduped.push({
      title: ch.title,
      offset: ch.offset,
      page: Math.floor(ch.offset / PAGE_SIZE),
      localOffset: ch.offset % PAGE_SIZE,
    });
    lastOffset = ch.offset;
    if (deduped.length >= 240) break;
  }
  return deduped;
}

function findAllMatches(lowerText, query) {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return [];
  const matches = [];
  let pos = 0;
  while (pos < lowerText.length && matches.length < MAX_MATCHES) {
    const idx = lowerText.indexOf(needle, pos);
    if (idx === -1) break;
    matches.push(idx);
    pos = idx + needle.length;
  }
  return matches;
}

function renderChunkWithMarkers(escapeHtml, chunk, chunkStart, queryLen, matches, activeMatchIdx, chapterLocalOffset) {
  const chunkEnd = chunkStart + chunk.length;
  const pageMatches = [];
  if (queryLen >= 2 && matches.length > 0) {
    for (let i = 0; i < matches.length; i++) {
      const mStart = matches[i];
      if (mStart >= chunkEnd) break;
      if (mStart + queryLen <= chunkStart) continue;
      const localStart = Math.max(0, mStart - chunkStart);
      const localEnd = Math.min(chunk.length, mStart + queryLen - chunkStart);
      pageMatches.push({ start: localStart, end: localEnd, isActive: i === activeMatchIdx });
    }
  }

  const insertAnchor =
    typeof chapterLocalOffset === 'number' && chapterLocalOffset >= 0 && chapterLocalOffset <= chunk.length;

  let out = '';
  let cursor = 0;
  let anchorPlaced = false;

  const emitPlain = (from, to) => {
    if (insertAnchor && !anchorPlaced && chapterLocalOffset >= from && chapterLocalOffset <= to) {
      out += escapeHtml(chunk.slice(from, chapterLocalOffset));
      out += '<span id="ebChapterAnchor"></span>';
      out += escapeHtml(chunk.slice(chapterLocalOffset, to));
      anchorPlaced = true;
    } else {
      out += escapeHtml(chunk.slice(from, to));
    }
  };

  for (const m of pageMatches) {
    if (m.start > cursor) emitPlain(cursor, m.start);
    if (insertAnchor && !anchorPlaced && chapterLocalOffset >= m.start && chapterLocalOffset <= m.end) {
      out += '<span id="ebChapterAnchor"></span>';
      anchorPlaced = true;
    }
    const cls = m.isActive ? 'eb-mark eb-mark-active' : 'eb-mark';
    const attr = m.isActive ? ' data-active-match="1"' : '';
    out += `<mark class="${cls}"${attr}>${escapeHtml(chunk.slice(m.start, m.end))}</mark>`;
    cursor = Math.max(cursor, m.end);
  }

  if (cursor < chunk.length) emitPlain(cursor, chunk.length);
  if (insertAnchor && !anchorPlaced) out += '<span id="ebChapterAnchor"></span>';
  return out;
}

const SCOPED_STYLES = `
  <style>
    .eb-tnum { font-variant-numeric: tabular-nums; }
    .eb-search-wrap { position: relative; width: 320px; max-width: 100%; }
    .eb-search-icon {
      position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
      color: var(--text-muted); pointer-events: none; display: inline-flex;
    }
    .eb-search-wrap .input { padding-left: 34px; padding-right: 30px; }
    .eb-search-clear {
      position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
      background: none; border: none; color: var(--text-muted); cursor: pointer;
      width: 24px; height: 24px; border-radius: 6px; display: inline-flex;
      align-items: center; justify-content: center;
    }
    .eb-search-clear:hover { background: var(--surface-alt); color: var(--text); }
    .eb-bm-btn {
      width: 30px; height: 30px; border-radius: 7px; border: 1px solid transparent;
      background: transparent; color: var(--text-muted); cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .eb-bm-btn:hover { background: var(--surface-alt); border-color: var(--border); color: var(--text); }
    .eb-bm-btn.active { color: var(--accent); }
    .eb-reader-bar {
      position: sticky; top: 0; z-index: 15; background: var(--bg);
      border-bottom: 1px solid var(--border); margin: -24px -28px 18px; padding: 0;
    }
    .eb-progress-strip { height: 3px; background: var(--border); width: 100%; }
    .eb-progress-fill { height: 100%; background: var(--accent); transition: width 0.14s ease; }
    .eb-reader-controls {
      display: flex; align-items: center; justify-content: space-between;
      gap: 10px; flex-wrap: wrap; padding: 10px 24px;
    }
    .eb-chapters-drawer {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 12px 14px; max-width: 880px;
      margin: 0 auto 16px; max-height: 280px; overflow-y: auto; box-shadow: var(--shadow);
    }
    .eb-ch-item {
      display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
      width: 100%; text-align: left; background: none; border: none;
      padding: 6px 8px; border-radius: 6px; cursor: pointer;
      color: var(--text); font-size: 13px;
    }
    .eb-ch-item:hover { background: var(--surface-alt); }
    .eb-ch-item.active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
    .eb-mark { background: rgba(234, 179, 8, 0.35); color: inherit; padding: 0 2px; border-radius: 2px; }
    .eb-mark-active { background: #eab308; color: #111; outline: 2px solid var(--accent); }
    .eb-warn-row { display: flex; align-items: flex-start; gap: 10px; }
    .eb-warn-icon { color: var(--danger); flex-shrink: 0; margin-top: 2px; display: inline-flex; }
  </style>
`;

export async function renderEbooks(ctx) {
  const [initialCatalog, bmData] = await Promise.all([
    ctx.api('/api/ebooks'),
    ctx.api('/api/bookmarks').catch(() => ({ bookmarks: [] })),
  ]);

  let catalog = initialCatalog;
  const bookmarkedIds = new Set(
    (bmData.bookmarks || [])
      .filter((b) => b.kind === 'ebook')
      .map((b) => b.target_id)
  );

  let viewMode = 'categories'; // 'categories' | 'all' | 'bookmarked'
  let searchQuery = '';
  let selectedCategory = null;
  let activeBookId = ctx.param?.bookId || null;
  const readerPrefs = loadReaderPrefs();

  let detachScrollListener = null;
  function clearScrollListener() {
    if (detachScrollListener) {
      detachScrollListener();
      detachScrollListener = null;
    }
  }
  ctx.onCleanup(() => clearScrollListener());

  async function toggleBookmark(book) {
    try {
      const res = await ctx.api('/api/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({
          id: `ebook:${book.id}`,
          kind: 'ebook',
          targetId: book.id,
          title: book.title,
          subtitle: book.author || book.category || '',
        }),
      });
      if (res.bookmarked) {
        bookmarkedIds.add(book.id);
        ctx.toast(`Bookmarked "${book.title}"`);
      } else {
        bookmarkedIds.delete(book.id);
        ctx.toast(`Removed bookmark for "${book.title}"`);
      }
      return res.bookmarked;
    } catch (err) {
      ctx.toast(`Bookmark failed: ${err.message}`);
      return bookmarkedIds.has(book.id);
    }
  }

  function renderBookCard(b, showCategory = false) {
    const isBm = bookmarkedIds.has(b.id);
    const saved = loadBookPos(b.id);
    const pct = saved && typeof saved.pct === 'number' && saved.pct > 0 ? saved.pct : null;
    return `
      <article class="card card-clickable" data-read-book="${ctx.escapeHtml(b.id)}" style="display:flex;flex-direction:column">
        <div class="flex-between" style="flex-wrap:nowrap">
          <div class="flex-row" style="gap:6px">
            <span class="badge badge-low">${ctx.escapeHtml((b.format || 'txt').toUpperCase())}</span>
            ${showCategory && b.category ? `<span class="muted" style="font-size:12px">${ctx.escapeHtml(b.category)}</span>` : ''}
          </div>
          <div class="flex-row" style="gap:6px">
            <span class="muted mono eb-tnum" style="font-size:12px">${formatSize(b.bytes)}</span>
            <button
              type="button"
              class="eb-bm-btn ${isBm ? 'active' : ''}"
              data-toggle-bm="${ctx.escapeHtml(b.id)}"
              title="${isBm ? 'Remove bookmark' : 'Bookmark book'}"
              aria-label="${isBm ? 'Remove bookmark' : 'Bookmark book'}"
              aria-pressed="${isBm}"
            >${SVG.bookmark(isBm)}</button>
          </div>
        </div>
        <h3 style="margin:10px 0 4px;font-size:16px;letter-spacing:-0.01em">${ctx.escapeHtml(b.title)}</h3>
        <div class="muted" style="font-size:12.5px;margin-bottom:8px">${ctx.escapeHtml(b.author || 'Unknown Author')}</div>
        <p class="muted" style="margin:0;font-size:13px;line-height:1.48;flex:1">${ctx.escapeHtml(b.summary || '')}</p>
        ${
          pct !== null
            ? `<div class="muted mono eb-tnum" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border);font-size:11.5px;display:flex;align-items:center;gap:8px">
                <span>Resume &middot; ${pct}%</span>
                <span style="flex:1;height:3px;background:var(--border);border-radius:999px;overflow:hidden">
                  <span style="display:block;height:100%;width:${pct}%;background:var(--accent)"></span>
                </span>
              </div>`
            : ''
        }
      </article>`;
  }

  function wireBookGrid(container, onBookmarkChange) {
    container.querySelectorAll('[data-read-book]').forEach((card) => {
      card.addEventListener('click', () => {
        activeBookId = card.dataset.readBook;
        ctx.main.scrollTop = 0;
        render();
      });
    });
    container.querySelectorAll('[data-toggle-bm]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const book = catalog.books.find((x) => x.id === btn.dataset.toggleBm);
        if (!book) return;
        await toggleBookmark(book);
        onBookmarkChange();
      });
    });
  }

  function renderLibraryShell() {
    clearScrollListener();
    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">E-Books</h1>
          <span class="page-count">${catalog.books.length}</span>
        </div>
        <div class="flex-row">
          <div class="eb-search-wrap">
            <span class="eb-search-icon">${SVG.search}</span>
            <input
              type="search"
              id="ebSearchInput"
              class="input"
              placeholder="Search titles, authors, topics"
              value="${ctx.escapeHtml(searchQuery)}"
              aria-label="Search e-books"
            />
            <button
              type="button"
              id="ebSearchClear"
              class="eb-search-clear ${searchQuery ? '' : 'hidden'}"
              title="Clear search"
              aria-label="Clear search"
            >${SVG.x}</button>
          </div>
          <input type="file" id="ebookFileInput" accept=".txt,.md,.html,.htm,.pdf" class="hidden" />
          <button class="btn btn-primary" id="btnAddBook">${SVG.plus} Add book</button>
        </div>
      </div>

      <div id="ebViewToggle" class="hidden"></div>
      <div id="ebBodyHost"></div>
    `;

    const fileInput = document.getElementById('ebookFileInput');
    document.getElementById('btnAddBook').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const buf = await file.arrayBuffer();
        const b64 = arrayBufferToBase64(buf);
        await ctx.api('/api/ebooks/upload', {
          method: 'POST',
          body: JSON.stringify({ name: file.name, contentBase64: b64 }),
        });
        ctx.toast(`Added "${file.name}" to E-Books library`);
        catalog = await ctx.api('/api/ebooks');
        await ctx.refreshStatus();
        renderLibraryShell();
      } catch (err) {
        ctx.toast(`Upload failed: ${err.message}`);
      }
    });

    const searchInput = document.getElementById('ebSearchInput');
    const clearBtn = document.getElementById('ebSearchClear');

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      clearBtn.classList.toggle('hidden', !searchQuery);
      renderLibraryBody();
    });

    clearBtn.addEventListener('click', () => {
      searchQuery = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderLibraryBody();
      searchInput.focus();
    });

    renderLibraryToggle();
    renderLibraryBody();
  }

  function renderLibraryToggle() {
    const host = document.getElementById('ebViewToggle');
    if (!host) return;
    host.innerHTML = `
      <button class="pill ${viewMode === 'categories' ? 'active' : ''}" data-eb-view="categories">
        Categories <span class="eb-tnum" style="opacity:0.75">(${catalog.categories.length})</span>
      </button>
      <button class="pill ${viewMode === 'all' ? 'active' : ''}" data-eb-view="all">
        All Books <span class="eb-tnum" style="opacity:0.75">(${catalog.books.length})</span>
      </button>
      <button class="pill ${viewMode === 'bookmarked' ? 'active' : ''}" data-eb-view="bookmarked" style="display:inline-flex;align-items:center;gap:6px">
        ${SVG.bookmark(viewMode === 'bookmarked' || bookmarkedIds.size > 0)}
        <span>Bookmarked</span>
        <span class="eb-tnum" style="opacity:0.78">(${bookmarkedIds.size})</span>
      </button>
    `;
    host.querySelectorAll('[data-eb-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.ebView;
        renderLibraryToggle();
        renderLibraryBody();
      });
    });
  }

  function renderLibraryBody() {
    const host = document.getElementById('ebBodyHost');
    if (!host) return;
    const q = searchQuery.trim().toLowerCase();
    const activeCat = selectedCategory || (viewMode === 'bookmarked' ? '__bookmarked__' : '__all__');

    let pool = catalog.books;
    if (activeCat === '__bookmarked__') {
      pool = catalog.books.filter((b) => bookmarkedIds.has(b.id));
    } else if (activeCat !== '__all__' && activeCat !== '__safety__') {
      pool = catalog.books.filter((b) => b.category === activeCat);
    }

    const filtered = q
      ? pool.filter((b) =>
          `${b.title || ''} ${b.author || ''} ${b.category || ''} ${b.summary || ''}`.toLowerCase().includes(q)
        )
      : pool;

    const railHtml = `
      <nav class="category-rail" aria-label="Book categories">
        <button type="button" class="cat-rail-btn ${activeCat === '__all__' ? 'active' : ''}" data-rail-cat="__all__">
          <span>All books</span>
          <span class="cat-rail-count">${catalog.books.length}</span>
        </button>
        ${
          bookmarkedIds.size > 0
            ? `<button type="button" class="cat-rail-btn ${activeCat === '__bookmarked__' ? 'active' : ''}" data-rail-cat="__bookmarked__">
                <span>Bookmarked</span>
                <span class="cat-rail-count">${bookmarkedIds.size}</span>
              </button>`
            : ''
        }
        <div class="section-divider" style="margin:6px 0"></div>
        ${catalog.categories
          .map(
            (cat) => `
          <button type="button" class="cat-rail-btn ${activeCat === cat.name ? 'active' : ''}" data-rail-cat="${ctx.escapeHtml(cat.name)}">
            <span>${ctx.escapeHtml(cat.name)}</span>
            <span class="cat-rail-count">${cat.count}</span>
          </button>`
          )
          .join('')}
        <div class="section-divider" style="margin:6px 0"></div>
        <button type="button" class="cat-rail-btn ${activeCat === '__safety__' ? 'active' : ''}" data-rail-cat="__safety__">
          <span>Safety notes</span>
        </button>
      </nav>
    `;

    const rightHtml =
      activeCat === '__safety__'
        ? `<div class="card">
            <h2 style="margin:0 0 12px;font-size:16px;font-weight:600">Field library safety notes</h2>
            <div class="callout-warn">Many manuals in this archive are historical public-domain editions. Verify modern sanitation, electrical, and medical standards before field use.</div>
            <ul style="line-height:1.65;padding-left:18px;margin:0;font-size:13px">
              <li><strong>Medical references:</strong> Educational emergency reference only; not a substitute for licensed care when available.</li>
              <li><strong>Canning:</strong> Low-acid foods (meats, vegetables, beans) require pressure canning to destroy <em>Clostridium botulinum</em> spores.</li>
              <li><strong>Foraging:</strong> Never eat wild mushrooms or unverified plants without 100% positive multi-source identification.</li>
              <li><strong>Electrical and smithing:</strong> Isolate power sources, ventilate forges outdoors, and wear eye protection.</li>
            </ul>
          </div>`
        : filtered.length === 0
        ? `<div class="card empty-state">No books match the current filter.</div>`
        : `<div class="hairline-panel">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  ${activeCat === '__all__' || activeCat === '__bookmarked__' ? '<th>Category</th>' : ''}
                  <th>Size</th>
                  <th style="width:40px"></th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map((b) => {
                    const isBm = bookmarkedIds.has(b.id);
                    const savedPos = readProgress(b.id);
                    const pct = savedPos && savedPos.totalPages > 1 ? Math.round(((savedPos.page + 1) / savedPos.totalPages) * 100) : 0;
                    return `
                      <tr class="row-clickable" tabindex="0" data-read-book="${ctx.escapeHtml(b.id)}">
                        <td>
                          <div style="font-weight:500">${ctx.escapeHtml(b.title)}</div>
                          ${pct > 0 ? `<div class="muted" style="font-size:12px">${pct}% read</div>` : ''}
                        </td>
                        <td class="muted">${ctx.escapeHtml(b.author || '')}</td>
                        ${activeCat === '__all__' || activeCat === '__bookmarked__' ? `<td class="muted" style="white-space:nowrap">${ctx.escapeHtml(b.category)}</td>` : ''}
                        <td class="muted" style="white-space:nowrap">${formatSize(b.bytes)}</td>
                        <td>
                          <button type="button" class="eb-bm-btn ${isBm ? 'active' : ''}" data-toggle-bm="${ctx.escapeHtml(b.id)}" aria-label="${isBm ? 'Remove bookmark' : 'Bookmark book'}" aria-pressed="${isBm}">${SVG.bookmark(isBm)}</button>
                        </td>
                      </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>`;

    host.innerHTML = `<div class="library-split">${railHtml}<div>${rightHtml}</div></div>`;

    host.querySelectorAll('[data-rail-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.railCat;
        if (val === '__all__') {
          selectedCategory = null;
          viewMode = 'all';
          ctx.replaceUrlState?.('ebooks', null);
        } else if (val === '__bookmarked__') {
          selectedCategory = null;
          viewMode = 'bookmarked';
          ctx.replaceUrlState?.('ebooks', { filter: 'bookmarked' });
        } else {
          selectedCategory = val;
          ctx.replaceUrlState?.('ebooks', { cat: val });
        }
        renderLibraryBody();
      });
    });

    host.querySelectorAll('[data-read-book]').forEach((row) => {
      const open = () => {
        activeBookId = row.dataset.readBook;
        ctx.replaceUrlState?.('ebooks', { bookId: activeBookId });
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
        const book = catalog.books.find((x) => x.id === btn.dataset.toggleBm);
        if (!book) return;
        await toggleBookmark(book);
        renderLibraryBody();
      });
    });
  }

  function renderSafetyNotes() {
    clearScrollListener();
    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <button class="btn btn-sm mb-2" id="btnBackCats">${SVG.arrowLeft} Back to Categories</button>
      <div class="card" style="max-width:820px;padding:24px 26px">
        <h1 class="page-title" style="margin-bottom:14px;display:flex;align-items:center;gap:10px">
          <span style="color:var(--warn);display:inline-flex">${SVG.alert}</span>
          <span>Field Library Safety Notes</span>
        </h1>
        <div class="callout-warn eb-warn-row">
          <span class="eb-warn-icon">${SVG.alert}</span>
          <div>
            <strong>Historical Public-Domain Manuals:</strong> Many curated trade, medical, and agricultural manuals in this offline library come from classic public-domain editions (Project Gutenberg and USDA bulletins). Verify modern sanitation, electrical, and medical safety standards before applying historical procedures.
          </div>
        </div>
        <ul style="line-height:1.72;padding-left:20px;margin:14px 0 0;font-size:14.5px">
          <li style="margin-bottom:8px"><strong>Medical &amp; Herbal References:</strong> Intended as emergency educational reference only — never a substitute for licensed medical care when available.</li>
          <li style="margin-bottom:8px"><strong>Food Preservation &amp; Canning:</strong> Low-acid foods (meats, vegetables, beans) must be pressure-canned to destroy <em>Clostridium botulinum</em> spores. Boiling-water baths are only safe for high-acid foods (fruits, pickles, jams).</li>
          <li style="margin-bottom:8px"><strong>Wild Plants &amp; Foraging:</strong> Never consume any wild mushroom or unknown plant without 100% positive multi-source identification.</li>
          <li><strong>Electrical &amp; Smithing:</strong> Always lock out energy sources, ventilate charcoal or propane forges outdoors, and wear eye protection.</li>
        </ul>
      </div>
    `;
    document.getElementById('btnBackCats').addEventListener('click', () => {
      selectedCategory = null;
      render();
    });
  }

  function renderCategoryBooks(catName) {
    clearScrollListener();
    const books = catalog.books.filter((b) => b.category === catName);
    const catMeta = catalog.categories.find((c) => c.name === catName);

    ctx.main.innerHTML = `
      ${SCOPED_STYLES}
      <div class="flex-between mb-2">
        <button class="btn btn-sm" id="btnBackCats">${SVG.arrowLeft} All Categories</button>
        <span class="muted eb-tnum" style="font-size:13px">${books.length} ${books.length === 1 ? 'title' : 'titles'} available offline</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">${ctx.escapeHtml(catName)}</h1>
          ${catMeta?.description ? `<p class="page-subtitle">${ctx.escapeHtml(catMeta.description)}</p>` : ''}
        </div>
      </div>
      <div class="grid-2" id="ebCatGrid">${books.map((b) => renderBookCard(b, false)).join('')}</div>
    `;

    document.getElementById('btnBackCats').addEventListener('click', () => {
      selectedCategory = null;
      render();
    });

    wireBookGrid(document.getElementById('ebCatGrid'), () => renderCategoryBooks(catName));
  }

  async function renderReader(bookId) {
    clearScrollListener();
    ctx.main.innerHTML = `<div class="card">Loading book...</div>`;
    const data = await ctx.api(`/api/ebooks/read/${encodeURIComponent(bookId)}`);
    const book = data.book;

    if (data.isPdf) {
      const drawPdf = () => {
        const isBm = bookmarkedIds.has(book.id);
        ctx.main.innerHTML = `
          ${SCOPED_STYLES}
          <div class="flex-between mb-2">
            <div class="flex-row">
              <button class="btn btn-sm" id="btnCloseBook">${SVG.arrowLeft} Library</button>
              <strong style="font-size:14.5px">${ctx.escapeHtml(book.title)}</strong>
            </div>
            <div class="flex-row">
              <button class="btn btn-sm" id="btnPdfBookmark" aria-pressed="${isBm}">
                ${SVG.bookmark(isBm)} ${isBm ? 'Bookmarked' : 'Bookmark'}
              </button>
              <a class="btn btn-sm" href="${ctx.escapeHtml(data.url)}" download>${SVG.download} Download PDF</a>
            </div>
          </div>
          <iframe src="${ctx.escapeHtml(data.url)}" style="width:100%;height:calc(100vh - 150px);border:1px solid var(--border);border-radius:10px" title="${ctx.escapeHtml(book.title)}"></iframe>
        `;
        document.getElementById('btnCloseBook').addEventListener('click', () => {
          activeBookId = null;
          render();
        });
        document.getElementById('btnPdfBookmark').addEventListener('click', async () => {
          await toggleBookmark(book);
          drawPdf();
        });
      };
      drawPdf();
      return;
    }

    const fullText = data.content || '';
    const lowerText = fullText.toLowerCase();
    const totalPages = Math.max(1, Math.ceil(fullText.length / PAGE_SIZE));
    const chapters = detectChapters(fullText);

    const savedPos = loadBookPos(book.id);
    let currentPage = savedPos ? Math.min(totalPages - 1, Math.max(0, savedPos.page)) : 0;
    let pendingScrollRatio = savedPos && typeof savedPos.scrollRatio === 'number' ? savedPos.scrollRatio : 0;
    let pendingChapterLocalOffset = null;
    let chaptersOpen = false;

    let findQuery = '';
    let matches = [];
    let activeMatchIdx = -1;

    function computePercent(scrollRatio = 0) {
      if (!fullText.length) return 100;
      const chunkStart = currentPage * PAGE_SIZE;
      const chunkLen = Math.min(PAGE_SIZE, fullText.length - chunkStart);
      const posChars = chunkStart + chunkLen * Math.min(1, Math.max(0, scrollRatio));
      return Math.min(100, Math.max(0, Math.round((posChars / fullText.length) * 100)));
    }

    function persistCurrentScroll() {
      const maxScroll = Math.max(0, ctx.main.scrollHeight - ctx.main.clientHeight);
      const ratio = maxScroll > 0 ? ctx.main.scrollTop / maxScroll : currentPage >= totalPages - 1 ? 1 : 0;
      const pct = computePercent(ratio);
      const fillEl = document.getElementById('ebProgressFill');
      const pctEl = document.getElementById('ebProgressPct');
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      saveBookPos(book.id, { page: currentPage, scrollRatio: ratio, pct, updatedAt: Date.now() });
    }

    let scrollTimer = null;
    const onScroll = () => {
      const maxScroll = Math.max(0, ctx.main.scrollHeight - ctx.main.clientHeight);
      const ratio = maxScroll > 0 ? ctx.main.scrollTop / maxScroll : 0;
      const pct = computePercent(ratio);
      const fillEl = document.getElementById('ebProgressFill');
      const pctEl = document.getElementById('ebProgressPct');
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(persistCurrentScroll, 220);
    };

    ctx.main.addEventListener('scroll', onScroll, { passive: true });
    detachScrollListener = () => {
      clearTimeout(scrollTimer);
      ctx.main.removeEventListener('scroll', onScroll);
    };

    function getActiveChapterIndex() {
      if (!chapters.length) return -1;
      const pageStart = currentPage * PAGE_SIZE;
      let idx = 0;
      for (let i = 0; i < chapters.length; i++) {
        if (chapters[i].offset <= pageStart + PAGE_SIZE * 0.5) idx = i;
        else break;
      }
      return idx;
    }

    function jumpToMatch(idx) {
      if (!matches.length) return;
      activeMatchIdx = ((idx % matches.length) + matches.length) % matches.length;
      const targetPage = Math.floor(matches[activeMatchIdx] / PAGE_SIZE);
      currentPage = targetPage;
      pendingScrollRatio = null;
      pendingChapterLocalOffset = null;
      drawPage({ scrollToMatch: true });
    }

    function drawPage(opts = {}) {
      const chunkStart = currentPage * PAGE_SIZE;
      const chunk = fullText.slice(chunkStart, chunkStart + PAGE_SIZE);
      const safeHtml = renderChunkWithMarkers(
        ctx.escapeHtml,
        chunk,
        chunkStart,
        findQuery.trim().length,
        matches,
        activeMatchIdx,
        pendingChapterLocalOffset
      );

      const isBm = bookmarkedIds.has(book.id);
      const initialPct = computePercent(pendingScrollRatio || 0);
      const activeChIdx = getActiveChapterIndex();
      const fontStack =
        readerPrefs.fontFamily === 'sans'
          ? 'var(--font-sans)'
          : 'Georgia, "Times New Roman", serif';

      const matchSummary =
        findQuery.trim().length >= 2
          ? matches.length > 0
            ? `Match ${activeMatchIdx + 1} of ${matches.length}${matches.length >= MAX_MATCHES ? '+' : ''}`
            : '0 matches'
          : '';

      ctx.main.innerHTML = `
        ${SCOPED_STYLES}
        <div class="eb-reader-bar">
          <div class="eb-progress-strip">
            <div id="ebProgressFill" class="eb-progress-fill" style="width:${initialPct}%"></div>
          </div>
          <div class="eb-reader-controls">
            <div class="flex-row" style="gap:10px;min-width:0">
              <button class="btn btn-sm" id="btnCloseBook">${SVG.arrowLeft} Library</button>
              <div style="min-width:0">
                <div style="font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:340px">${ctx.escapeHtml(book.title)}</div>
                <div class="muted eb-tnum" style="font-size:11.5px">
                  ${ctx.escapeHtml(book.author || 'Local Library')} &middot;
                  <span id="ebProgressPct">${initialPct}%</span> read
                </div>
              </div>
            </div>

            <div class="flex-row" style="gap:6px">
              ${
                chapters.length > 0
                  ? `<button class="btn btn-sm ${chaptersOpen ? 'btn-primary' : ''}" id="btnToggleChapters" aria-expanded="${chaptersOpen}">
                      ${SVG.list} Chapters <span class="eb-tnum">(${chapters.length})</span>
                    </button>`
                  : ''
              }

              <div class="flex-row" style="gap:4px">
                <input
                  type="search"
                  id="bookFindInput"
                  class="input"
                  style="width:170px;padding:5px 9px;font-size:12.5px"
                  placeholder="Find in book..."
                  value="${ctx.escapeHtml(findQuery)}"
                  aria-label="Find in book"
                />
                ${
                  findQuery.trim().length >= 2
                    ? `
                  <span class="mono muted eb-tnum" style="font-size:11.5px;padding:0 4px;white-space:nowrap">${matchSummary}</span>
                  <button class="btn btn-sm" id="btnPrevMatch" title="Previous match (Shift+Enter)" ${matches.length === 0 ? 'disabled' : ''}>${SVG.chevronUp}</button>
                  <button class="btn btn-sm" id="btnNextMatch" title="Next match (Enter)" ${matches.length === 0 ? 'disabled' : ''}>${SVG.chevronDown}</button>
                  <button class="btn btn-sm" id="btnClearFind" title="Clear search">${SVG.x}</button>
                `
                    : ''
                }
              </div>

              <button class="btn btn-sm" id="btnFontFamily" title="Switch Serif / Sans-serif font">
                ${readerPrefs.fontFamily === 'serif' ? 'Serif' : 'Sans'}
              </button>
              <button class="btn btn-sm" id="btnFontMinus" title="Decrease font size">A-</button>
              <button class="btn btn-sm" id="btnFontPlus" title="Increase font size">A+</button>
              <button class="btn btn-sm" id="btnReaderBookmark" title="${isBm ? 'Remove bookmark' : 'Bookmark book'}" aria-pressed="${isBm}">
                ${SVG.bookmark(isBm)}
              </button>

              <button class="btn btn-sm" id="btnPrevPage" ${currentPage === 0 ? 'disabled' : ''}>Prev</button>
              <span class="mono eb-tnum" style="font-size:12px;padding:0 2px">${currentPage + 1}/${totalPages}</span>
              <button class="btn btn-sm" id="btnNextPage" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>Next</button>
            </div>
          </div>
        </div>

        ${
          chaptersOpen && chapters.length > 0
            ? `
          <div class="eb-chapters-drawer" role="region" aria-label="Detected chapters">
            <div class="flex-between" style="margin-bottom:8px;padding:0 4px">
              <span style="font-size:12px;font-weight:600;color:var(--text-muted)">
                Chapters &amp; Sections (${chapters.length})
              </span>
              <button class="btn btn-sm" id="btnCloseChapters">${SVG.x} Close</button>
            </div>
            <div>
              ${chapters
                .map(
                  (ch, idx) => `
                <button type="button" class="eb-ch-item ${idx === activeChIdx ? 'active' : ''}" data-jump-chapter="${idx}">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ctx.escapeHtml(ch.title)}</span>
                  <span class="mono muted eb-tnum" style="font-size:11px;flex-shrink:0">Sec ${ch.page + 1}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>`
            : ''
        }

        <article class="reader-body" style="font-size:${readerPrefs.fontSize}px;font-family:${fontStack}">${safeHtml}</article>

        <div class="flex-between mt-2" style="max-width:880px;margin:16px auto 24px">
          <button class="btn btn-sm" id="btnPrevPageBottom" ${currentPage === 0 ? 'disabled' : ''}>${SVG.arrowLeft} Previous Section</button>
          <span class="mono muted eb-tnum" style="font-size:12px">Section ${currentPage + 1} of ${totalPages}</span>
          <button class="btn btn-sm" id="btnNextPageBottom" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>Next Section</button>
        </div>
      `;

      document.getElementById('btnCloseBook').addEventListener('click', () => {
        persistCurrentScroll();
        clearScrollListener();
        activeBookId = null;
        ctx.main.scrollTop = 0;
        render();
      });

      document.getElementById('btnToggleChapters')?.addEventListener('click', () => {
        chaptersOpen = !chaptersOpen;
        pendingScrollRatio = null;
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      document.getElementById('btnCloseChapters')?.addEventListener('click', () => {
        chaptersOpen = false;
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      ctx.main.querySelectorAll('[data-jump-chapter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = chapters[Number(btn.dataset.jumpChapter)];
          if (!ch) return;
          currentPage = ch.page;
          pendingChapterLocalOffset = ch.localOffset;
          pendingScrollRatio = null;
          chaptersOpen = false;
          drawPage({ scrollToChapter: true });
        });
      });

      document.getElementById('btnFontFamily').addEventListener('click', () => {
        readerPrefs.fontFamily = readerPrefs.fontFamily === 'serif' ? 'sans' : 'serif';
        saveReaderPrefs(readerPrefs);
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      document.getElementById('btnFontMinus').addEventListener('click', () => {
        readerPrefs.fontSize = Math.max(12, readerPrefs.fontSize - 2);
        saveReaderPrefs(readerPrefs);
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      document.getElementById('btnFontPlus').addEventListener('click', () => {
        readerPrefs.fontSize = Math.min(26, readerPrefs.fontSize + 2);
        saveReaderPrefs(readerPrefs);
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      document.getElementById('btnReaderBookmark').addEventListener('click', async () => {
        await toggleBookmark(book);
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      const goPrev = () => {
        if (currentPage > 0) {
          currentPage--;
          pendingScrollRatio = 0;
          pendingChapterLocalOffset = null;
          drawPage({ resetScroll: true });
        }
      };
      const goNext = () => {
        if (currentPage < totalPages - 1) {
          currentPage++;
          pendingScrollRatio = 0;
          pendingChapterLocalOffset = null;
          drawPage({ resetScroll: true });
        }
      };

      document.getElementById('btnPrevPage').addEventListener('click', goPrev);
      document.getElementById('btnNextPage').addEventListener('click', goNext);
      document.getElementById('btnPrevPageBottom').addEventListener('click', goPrev);
      document.getElementById('btnNextPageBottom').addEventListener('click', goNext);

      const findEl = document.getElementById('bookFindInput');
      findEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const nextQuery = findEl.value.trim();
          if (nextQuery === findQuery && matches.length > 0) {
            jumpToMatch(e.shiftKey ? activeMatchIdx - 1 : activeMatchIdx + 1);
            return;
          }
          findQuery = nextQuery;
          matches = findAllMatches(lowerText, findQuery);
          if (matches.length > 0) {
            // Jump to first match at or after current page, else first match overall
            const pageStart = currentPage * PAGE_SIZE;
            const firstHere = matches.findIndex((pos) => pos >= pageStart);
            jumpToMatch(firstHere >= 0 ? firstHere : 0);
          } else {
            activeMatchIdx = -1;
            drawPage();
            if (findQuery.length >= 2) ctx.toast(`"${findQuery}" not found in this book`);
          }
        }
      });

      document.getElementById('btnPrevMatch')?.addEventListener('click', () => {
        jumpToMatch(activeMatchIdx - 1);
      });
      document.getElementById('btnNextMatch')?.addEventListener('click', () => {
        jumpToMatch(activeMatchIdx + 1);
      });
      document.getElementById('btnClearFind')?.addEventListener('click', () => {
        findQuery = '';
        matches = [];
        activeMatchIdx = -1;
        const prevTop = ctx.main.scrollTop;
        drawPage();
        ctx.main.scrollTop = prevTop;
      });

      requestAnimationFrame(() => {
        if (opts.scrollToMatch) {
          const mark = ctx.main.querySelector('[data-active-match="1"]');
          if (mark) mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
          persistCurrentScroll();
        } else if (opts.scrollToChapter) {
          const anchor = document.getElementById('ebChapterAnchor');
          if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
          pendingChapterLocalOffset = null;
          persistCurrentScroll();
        } else if (opts.resetScroll) {
          ctx.main.scrollTop = 0;
          persistCurrentScroll();
        } else if (typeof pendingScrollRatio === 'number') {
          const maxScroll = Math.max(0, ctx.main.scrollHeight - ctx.main.clientHeight);
          ctx.main.scrollTop = Math.round(maxScroll * pendingScrollRatio);
          pendingScrollRatio = null;
          persistCurrentScroll();
        }
      });
    }

    drawPage();
  }

  function render() {
    if (activeBookId) {
      return renderReader(activeBookId);
    }
    if (selectedCategory === '__safety__') {
      return renderSafetyNotes();
    }
    if (selectedCategory) {
      return renderCategoryBooks(selectedCategory);
    }
    renderLibraryShell();
  }

  render();
}
