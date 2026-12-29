const ICONS = {
  globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>',
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  maximize: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>',
  printer: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>',
  copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>',
};

function buildWordIndex(words) {
  const exact = new Map();
  const multiWord = [];
  for (const w of words || []) {
    const key = String(w.en || '').trim().toLowerCase();
    if (!key) continue;
    exact.set(key, w);
    if (key.includes(' ')) {
      multiWord.push({ key, parts: key.split(/\s+/), entry: w });
    }
    // Index slash-separated variants if present (e.g. "road / street")
    if (key.includes('/')) {
      for (const part of key.split('/').map((s) => s.trim()).filter(Boolean)) {
        if (!exact.has(part)) exact.set(part, w);
      }
    }
  }
  multiWord.sort((a, b) => b.parts.length - a.parts.length);
  return { exact, multiWord };
}

function lookupWord(token, index) {
  const clean = token.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  if (!clean) return null;
  if (index.exact.has(clean)) return index.exact.get(clean);
  // Simple English suffix normalization (plural / verb forms)
  const candidates = [];
  if (clean.endsWith('ies') && clean.length > 4) candidates.push(clean.slice(0, -3) + 'y');
  if (clean.endsWith('es') && clean.length > 3) candidates.push(clean.slice(0, -2));
  if (clean.endsWith('s') && clean.length > 3) candidates.push(clean.slice(0, -1));
  if (clean.endsWith('ing') && clean.length > 5) {
    candidates.push(clean.slice(0, -3), clean.slice(0, -3) + 'e');
  }
  if (clean.endsWith('ed') && clean.length > 4) {
    candidates.push(clean.slice(0, -2), clean.slice(0, -1));
  }
  for (const c of candidates) {
    if (index.exact.has(c)) return index.exact.get(c);
  }
  return null;
}

function translateSentenceOffline(sentence, targetLang, wordIndex, phrases) {
  const rawTokens = sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (rawTokens.length === 0) return { tokens: [], matchedCount: 0, combined: '', suggestedPhrase: null };

  const tokens = [];
  let i = 0;
  while (i < rawTokens.length) {
    let matchedMulti = null;
    for (const mw of wordIndex.multiWord) {
      if (i + mw.parts.length <= rawTokens.length) {
        const slice = rawTokens
          .slice(i, i + mw.parts.length)
          .map((t) => t.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''));
        if (slice.join(' ') === mw.key) {
          matchedMulti = mw;
          break;
        }
      }
    }
    if (matchedMulti) {
      const translated = matchedMulti.entry[targetLang] || '';
      tokens.push({
        source: rawTokens.slice(i, i + matchedMulti.parts.length).join(' '),
        target: translated,
        matched: Boolean(translated),
      });
      i += matchedMulti.parts.length;
      continue;
    }

    const raw = rawTokens[i];
    const hit = lookupWord(raw, wordIndex);
    const translated = hit?.[targetLang] || '';
    tokens.push({
      source: raw,
      target: translated || raw,
      matched: Boolean(translated),
    });
    i += 1;
  }

  const matchedCount = tokens.filter((t) => t.matched).length;
  const combined = tokens.map((t) => t.target).join(' ');

  // Suggest closest full emergency phrase if 2+ meaningful words overlap
  const queryWords = new Set(
    rawTokens
      .map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ''))
      .filter((w) => w.length >= 3)
  );
  let bestPhrase = null;
  let bestScore = 0;
  if (queryWords.size > 0) {
    for (const p of phrases || []) {
      const pWords = p.en
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3);
      let overlap = 0;
      for (const pw of pWords) {
        if (queryWords.has(pw)) overlap += 1;
      }
      if (overlap >= 2 && overlap > bestScore) {
        bestScore = overlap;
        bestPhrase = p;
      }
    }
  }

  return { tokens, matchedCount, combined, suggestedPhrase: bestPhrase };
}

function printPhrasebook(langObj, targetLang, phrases, words, escapeHtml) {
  const grouped = new Map();
  for (const p of phrases) {
    if (!grouped.has(p.category)) grouped.set(p.category, []);
    grouped.get(p.category).push(p);
  }

  const phraseSections = Array.from(grouped.entries())
    .map(
      ([cat, list]) => `
      <h2>${escapeHtml(cat)}</h2>
      <table>
        <thead><tr><th style="width:34%">English</th><th style="width:36%">${escapeHtml(langObj.name)} (${escapeHtml(langObj.native)})</th><th style="width:30%">Phonetic</th></tr></thead>
        <tbody>
          ${list
            .map((p) => {
              const tr = p.translations?.[targetLang] || { text: '', phonetic: '' };
              return `<tr><td>${escapeHtml(p.en)}</td><td><strong>${escapeHtml(tr.text)}</strong></td><td class="mono">${escapeHtml(tr.phonetic)}</td></tr>`;
            })
            .join('')}
        </tbody>
      </table>`
    )
    .join('');

  const dictRows = words
    .map(
      (w) => `
      <div class="word-cell">
        <span class="w-en">${escapeHtml(w.en)}</span>
        <span class="w-tr">${escapeHtml(w[targetLang] || '')}</span>
      </div>`
    )
    .join('');

  const html = `<!doctype html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>Offline Phrasebook — English to ${escapeHtml(langObj.name)}</title>
      <style>
        * { box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111; margin: 20px; font-size: 11px; line-height: 1.4; }
        h1 { font-size: 18px; margin: 0 0 4px; }
        .sub { color: #555; margin: 0 0 14px; font-size: 11px; }
        h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; margin: 14px 0 6px; border-bottom: 1px solid #111; padding-bottom: 3px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        th, td { border: 1px solid #ccc; padding: 5px 7px; text-align: left; vertical-align: top; }
        th { background: #f2f2f2; font-size: 10px; text-transform: uppercase; }
        .mono { font-family: ui-monospace, Consolas, monospace; font-size: 10px; color: #333; }
        .word-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 10px; margin-top: 6px; }
        .word-cell { display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding: 2px 0; gap: 6px; }
        .w-en { font-weight: 600; }
        @media print { body { margin: 10mm; } h2 { page-break-after: avoid; } tr { page-break-inside: avoid; } }
      </style>
    </head>
    <body>
      <h1>Offline Survival Phrasebook — English &rarr; ${escapeHtml(langObj.name)} (${escapeHtml(langObj.native)})</h1>
      <p class="sub">${phrases.length} emergency phrases · ${words.length} core survival words · Offline Toolbox</p>
      ${phraseSections}
      <h2>Core Survival Vocabulary (${words.length} Words)</h2>
      <div class="word-grid">${dictRows}</div>
    </body>
  </html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => iframe.remove(), 1500);
  }, 150);
}

export async function renderTranslate(ctx) {
  const data = await ctx.api('/api/translate');
  const langs = (data.languages || []).filter((l) => l.code !== 'en');
  const allPhrases = data.phrases || [];
  const allWords = data.words || [];
  const wordIndex = buildWordIndex(allWords);

  let targetLang = langs[0]?.code || 'es';
  let activeCategory = 'All';
  let query = ctx.param?.query || '';
  let sentenceInput = '';
  let flashcard = null; // { category, en, text, phonetic, langName }

  const categoryCounts = new Map();
  for (const p of allPhrases) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }
  const categories = ['All', ...categoryCounts.keys()];

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && flashcard) {
      flashcard = null;
      renderFlashcardOverlay();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  ctx.onCleanup(() => document.removeEventListener('keydown', onKeyDown));

  function getLangObj() {
    return langs.find((l) => l.code === targetLang) || langs[0] || { code: targetLang, name: targetLang, native: '' };
  }

  function renderFlashcardOverlay() {
    const slot = document.getElementById('translateFlashSlot');
    if (!slot) return;
    if (!flashcard) {
      slot.innerHTML = '';
      return;
    }
    slot.innerHTML = `
      <div class="flashcard-overlay" id="flashOverlay" style="background:rgba(9,10,11,0.95)">
        <div class="flashcard-box" style="background:#ffffff;color:#0f1113;border:1px solid #d4d7d9;max-width:760px;padding:42px 36px;box-shadow:0 20px 60px rgba(0,0,0,0.5)">
          <div style="font-size:12px;font-weight:500;color:#525860">
            ${ctx.escapeHtml(flashcard.category)} · ${ctx.escapeHtml(flashcard.langName)}
          </div>
          <div style="font-size:clamp(28px,5vw,44px);font-weight:800;margin:22px 0 14px;line-height:1.25;color:#0a0b0c;word-break:break-word">
            ${ctx.escapeHtml(flashcard.text)}
          </div>
          ${
            flashcard.phonetic
              ? `<div class="mono" style="font-size:17px;color:#3d444c;margin-bottom:20px">${ctx.escapeHtml(flashcard.phonetic)}</div>`
              : ''
          }
          <div style="font-size:18px;font-weight:500;color:#2c3238;padding-top:16px;border-top:1px solid #e2e5e8">
            ${ctx.escapeHtml(flashcard.en)}
          </div>
          <div style="margin-top:24px">
            <button class="btn btn-primary" id="btnCloseFlash" style="padding:10px 22px">${ICONS.x} Close Card (Esc)</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('btnCloseFlash')?.addEventListener('click', () => {
      flashcard = null;
      renderFlashcardOverlay();
    });
    document.getElementById('flashOverlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'flashOverlay') {
        flashcard = null;
        renderFlashcardOverlay();
      }
    });
  }

  function renderSentenceHelper() {
    const out = document.getElementById('sentenceHelperOutput');
    if (!out) return;
    const langObj = getLangObj();
    if (!sentenceInput.trim()) {
      out.innerHTML = `<div class="muted" style="font-size:12.5px">Example: type <code>need clean water doctor south</code> or <code>help hospital north</code> to map known dictionary words offline.</div>`;
      return;
    }

    const res = translateSentenceOffline(sentenceInput, targetLang, wordIndex, allPhrases);
    const chipsHtml = res.tokens
      .map(
        (t) => `
        <div style="display:inline-flex;flex-direction:column;padding:6px 10px;border-radius:8px;border:1px solid ${t.matched ? 'var(--accent)' : 'var(--border)'};background:${t.matched ? 'var(--accent-soft)' : 'var(--surface-alt)'};min-width:64px">
          <span class="muted" style="font-size:11px">${ctx.escapeHtml(t.source)}</span>
          <span style="font-weight:${t.matched ? '700' : '500'};font-size:14px;color:${t.matched ? 'var(--text)' : 'var(--text-muted)'}">${ctx.escapeHtml(t.target)}</span>
        </div>`
      )
      .join('');

    const suggestedTr = res.suggestedPhrase?.translations?.[targetLang];

    out.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">${chipsHtml}</div>
      <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
        <div class="flex-between" style="gap:8px">
          <div>
            <div class="muted" style="font-size:11.5px;font-variant-numeric:tabular-nums">
              ${ctx.escapeHtml(langObj.name)} · ${res.matchedCount} / ${res.tokens.length} word${res.tokens.length === 1 ? '' : 's'} matched in offline dictionary
            </div>
            <div style="font-size:18px;font-weight:700;color:var(--accent);margin-top:3px">${ctx.escapeHtml(res.combined)}</div>
          </div>
          <div class="flex-row" style="gap:6px">
            <button class="btn btn-sm" id="btnCopySentence">${ICONS.copy} Copy</button>
            <button class="btn btn-sm btn-primary" id="btnShowSentenceCard">${ICONS.maximize} Show Card</button>
          </div>
        </div>
        ${
          res.suggestedPhrase && suggestedTr
            ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
                <div style="font-size:12.5px">
                  <span class="muted">Closest full phrase:</span>
                  <strong>${ctx.escapeHtml(res.suggestedPhrase.en)}</strong> ${ICONS.arrowRight}
                  <span style="color:var(--accent);font-weight:600">${ctx.escapeHtml(suggestedTr.text)}</span>
                </div>
                <button class="btn btn-sm" id="btnShowSuggestedPhrase">${ICONS.maximize} Card</button>
              </div>`
            : ''
        }
      </div>
    `;

    document.getElementById('btnCopySentence')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(res.combined).catch(() => {});
      ctx.toast('Copied translation to clipboard');
    });

    document.getElementById('btnShowSentenceCard')?.addEventListener('click', () => {
      flashcard = {
        category: 'Word-by-Word Composition',
        langName: `${langObj.name} (${langObj.native})`,
        en: sentenceInput.trim(),
        text: res.combined,
        phonetic: `${res.matchedCount} of ${res.tokens.length} words matched from offline dictionary`,
      };
      renderFlashcardOverlay();
    });

    document.getElementById('btnShowSuggestedPhrase')?.addEventListener('click', () => {
      if (!res.suggestedPhrase || !suggestedTr) return;
      flashcard = {
        category: res.suggestedPhrase.category,
        langName: `${langObj.name} (${langObj.native})`,
        en: res.suggestedPhrase.en,
        text: suggestedTr.text,
        phonetic: suggestedTr.phonetic,
      };
      renderFlashcardOverlay();
    });
  }

  function renderResults() {
    const langObj = getLangObj();
    const q = query.trim().toLowerCase();

    const filteredPhrases = allPhrases.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (!q) return true;
      const tr = p.translations?.[targetLang];
      return (
        p.en.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (tr?.text || '').toLowerCase().includes(q) ||
        (tr?.phonetic || '').toLowerCase().includes(q)
      );
    });

    const filteredWords = allWords.filter((w) => {
      if (!q) return true;
      return (
        (w.en || '').toLowerCase().includes(q) ||
        (w[targetLang] || '').toLowerCase().includes(q) ||
        (w.category || '').toLowerCase().includes(q)
      );
    });

    const phraseHeading = document.getElementById('phraseHeading');
    const phraseGrid = document.getElementById('phraseGrid');
    const dictHeading = document.getElementById('dictHeading');
    const dictHeadRow = document.getElementById('dictHeadRow');
    const dictTbody = document.getElementById('dictTbody');

    if (phraseHeading) {
      phraseHeading.innerHTML = `Emergency Phrases — English ${ICONS.arrowRight} ${ctx.escapeHtml(langObj.name)} <span class="muted mono" style="font-size:13px;font-weight:500;font-variant-numeric:tabular-nums">(${filteredPhrases.length} of ${allPhrases.length})</span>`;
    }

    if (phraseGrid) {
      if (filteredPhrases.length === 0) {
        phraseGrid.innerHTML = `<div class="card muted" style="grid-column:1/-1">No phrases match "${ctx.escapeHtml(query)}" in ${ctx.escapeHtml(activeCategory)}.</div>`;
      } else {
        phraseGrid.innerHTML = filteredPhrases
          .map((p, i) => {
            const tr = p.translations?.[targetLang] || { text: '', phonetic: '' };
            return `
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px">
              <div>
                <div class="flex-between">
                  <span class="badge badge-low">${ctx.escapeHtml(p.category)}</span>
                  <button class="btn btn-sm" data-flash="${i}">${ICONS.maximize} Show Card</button>
                </div>
                <div style="font-weight:600;margin:10px 0 4px;font-size:14px">${ctx.escapeHtml(p.en)}</div>
                <div style="font-size:19px;font-weight:700;color:var(--accent);line-height:1.3;margin-bottom:4px">${ctx.escapeHtml(tr.text)}</div>
              </div>
              <div class="muted mono" style="font-size:12px">${ctx.escapeHtml(tr.phonetic)}</div>
            </div>`;
          })
          .join('');

        phraseGrid.querySelectorAll('[data-flash]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = filteredPhrases[Number(btn.dataset.flash)];
            if (!p) return;
            const tr = p.translations?.[targetLang] || { text: '', phonetic: '' };
            flashcard = {
              category: p.category,
              langName: `${langObj.name} (${langObj.native})`,
              en: p.en,
              text: tr.text,
              phonetic: tr.phonetic,
            };
            renderFlashcardOverlay();
          });
        });
      }
    }

    // Choose 2 secondary comparison languages distinct from targetLang
    const refLangs = langs.filter((l) => l.code !== targetLang).slice(0, 2);
    if (dictHeading) {
      dictHeading.innerHTML = `Survival Dictionary <span class="muted mono" style="font-size:13px;font-weight:500;font-variant-numeric:tabular-nums">(${filteredWords.length} of ${allWords.length} words)</span>`;
    }
    if (dictHeadRow) {
      dictHeadRow.innerHTML = `
        <th>English</th>
        <th>${ctx.escapeHtml(langObj.name)}</th>
        ${refLangs.map((l) => `<th>${ctx.escapeHtml(l.name)}</th>`).join('')}
        <th style="width:68px"></th>
      `;
    }
    if (dictTbody) {
      if (filteredWords.length === 0) {
        dictTbody.innerHTML = `<tr><td colspan="${3 + refLangs.length}" class="muted">No vocabulary words match "${ctx.escapeHtml(query)}".</td></tr>`;
      } else {
        dictTbody.innerHTML = filteredWords
          .map(
            (w, idx) => `
            <tr>
              <td><strong>${ctx.escapeHtml(w.en)}</strong></td>
              <td style="color:var(--accent);font-weight:600">${ctx.escapeHtml(w[targetLang] || '')}</td>
              ${refLangs.map((l) => `<td class="muted">${ctx.escapeHtml(w[l.code] || '')}</td>`).join('')}
              <td><button class="btn btn-sm" data-word-card="${idx}" title="Show large card">${ICONS.maximize}</button></td>
            </tr>`
          )
          .join('');

        dictTbody.querySelectorAll('[data-word-card]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const w = filteredWords[Number(btn.dataset.wordCard)];
            if (!w) return;
            flashcard = {
              category: 'Survival Dictionary',
              langName: `${langObj.name} (${langObj.native})`,
              en: w.en,
              text: w[targetLang] || '',
              phonetic: '',
            };
            renderFlashcardOverlay();
          });
        });
      }
    }
  }

  function renderShell() {
    const langObj = getLangObj();
    ctx.main.innerHTML = `
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">Translate</h1>
          <span class="page-count">${langs.length} languages, ${allPhrases.length} phrases, ${allWords.length} words</span>
        </div>
        <div class="flex-row" style="gap:8px">
          <select id="langSelect" class="select" style="width:205px">
            ${langs
              .map(
                (l) =>
                  `<option value="${ctx.escapeHtml(l.code)}" ${l.code === targetLang ? 'selected' : ''}>${ctx.escapeHtml(l.name)} (${ctx.escapeHtml(l.native)})</option>`
              )
              .join('')}
          </select>
          <button class="btn" id="btnPrintPhrasebook">${ICONS.printer} Print Phrasebook</button>
        </div>
      </div>

      <div class="card mb-2">
        <div class="flex-between" style="margin-bottom:8px">
          <h3 style="margin:0;font-size:14.5px">Word-by-Word Offline Sentence Helper</h3>
          <span class="muted" style="font-size:12px">Matches known words from local dictionary into ${ctx.escapeHtml(langObj.name)}</span>
        </div>
        <div class="flex-row" style="margin-bottom:10px">
          <input type="text" id="sentenceHelperInput" class="input" style="flex:1" placeholder="Type short English emergency phrase (e.g., need clean water doctor south)..." value="${ctx.escapeHtml(sentenceInput)}" />
          <button class="btn btn-sm" id="btnClearSentence">Clear</button>
        </div>
        <div id="sentenceHelperOutput"></div>
      </div>

      <div class="card mb-2">
        <div style="position:relative">
          <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text-muted);display:inline-flex;pointer-events:none">${ICONS.search}</span>
          <input type="search" id="translateFilter" class="input" style="padding-left:34px" placeholder="Search phrases &amp; vocabulary in English or ${ctx.escapeHtml(langObj.name)}..." value="${ctx.escapeHtml(query)}" />
        </div>
        <div class="pill-row mt-2" id="translateCatPills" style="margin-bottom:0">
          ${categories
            .map((cat) => {
              const count = cat === 'All' ? allPhrases.length : categoryCounts.get(cat) || 0;
              return `<button class="pill ${cat === activeCategory ? 'active' : ''}" data-tcat="${ctx.escapeHtml(cat)}">${ctx.escapeHtml(cat)} <span class="mono" style="opacity:0.75;font-size:11px;font-variant-numeric:tabular-nums">(${count})</span></button>`;
            })
            .join('')}
        </div>
      </div>

      <h3 id="phraseHeading" style="margin:0 0 10px;display:flex;align-items:center;gap:6px"></h3>
      <div class="grid-2 mb-2" id="phraseGrid"></div>

      <div class="card">
        <h3 id="dictHeading" style="margin:0 0 12px"></h3>
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead><tr id="dictHeadRow"></tr></thead>
            <tbody id="dictTbody"></tbody>
          </table>
        </div>
      </div>

      <div id="translateFlashSlot"></div>
    `;

    document.getElementById('langSelect').addEventListener('change', (e) => {
      targetLang = e.target.value;
      renderShell();
    });

    document.getElementById('btnPrintPhrasebook').addEventListener('click', () => {
      printPhrasebook(getLangObj(), targetLang, allPhrases, allWords, ctx.escapeHtml);
    });

    document.getElementById('sentenceHelperInput').addEventListener('input', (e) => {
      sentenceInput = e.target.value;
      renderSentenceHelper();
    });

    document.getElementById('btnClearSentence').addEventListener('click', () => {
      sentenceInput = '';
      const inp = document.getElementById('sentenceHelperInput');
      if (inp) inp.value = '';
      renderSentenceHelper();
    });

    document.getElementById('translateFilter').addEventListener('input', (e) => {
      query = e.target.value;
      renderResults();
    });

    document.getElementById('translateCatPills').querySelectorAll('[data-tcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.tcat;
        document.getElementById('translateCatPills').querySelectorAll('[data-tcat]').forEach((b) => {
          b.classList.toggle('active', b.dataset.tcat === activeCategory);
        });
        renderResults();
      });
    });

    renderSentenceHelper();
    renderResults();
    renderFlashcardOverlay();
  }

  renderShell();
}
