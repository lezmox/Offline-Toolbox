const ICON_CHECK = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
const ICON_FAIL = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

export async function renderSystem(ctx) {
  const status = (await ctx.refreshStatus()) || {};
  const storage = status.storage || {};
  const kiwix = status.kiwix || {};

  const budgetBytes = storage.budgetBytes || 700_000_000;
  const budgetLabel = storage.budgetFormatted || '700 MB';
  const percentUsed = Math.min(100, Number(storage.percentUsed || 0));
  const withinBudget = storage.withinBudget !== false;

  ctx.main.innerHTML = `
    <div class="page-header">
      <div class="page-title-row">
        <h1 class="page-title">Offline OS &amp; Storage</h1>
        <span class="page-count">${ctx.escapeHtml(storage.totalFormatted || '—')} / ${ctx.escapeHtml(budgetLabel)}</span>
      </div>
      <button class="btn btn-primary" id="btnSelfTest">Run readiness check</button>
    </div>

    <div class="hairline-panel mb-2">
      <div style="padding:12px 16px;border-bottom:1px solid var(--border)">
        <div class="progress-bar" style="height:6px">
          <div class="progress-fill ${withinBudget ? '' : 'over'}" style="width:${percentUsed}%"></div>
        </div>
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th>Module</th>
            <th>Files</th>
            <th>Size</th>
            <th style="width:180px">Share</th>
          </tr>
        </thead>
        <tbody>
          ${(storage.breakdown || [])
            .map((m) => {
              const rawPct = budgetBytes > 0 ? (m.bytes / budgetBytes) * 100 : 0;
              return `
              <tr>
                <td>${ctx.escapeHtml(m.name)}</td>
                <td class="muted">${Number(m.files || 0).toLocaleString()}</td>
                <td>${ctx.escapeHtml(m.formatted)}</td>
                <td>
                  <div class="flex-row" style="gap:8px;flex-wrap:nowrap">
                    <div class="progress-bar" style="flex:1">
                      <div class="progress-fill" style="width:${Math.min(100, rawPct)}%"></div>
                    </div>
                    <span class="muted" style="width:40px;text-align:right;font-size:12px">${rawPct.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>

    <div id="selfTestResult" class="mb-2"></div>

    <div class="grid-2">
      <div class="card">
        <h2 style="margin:0 0 8px;font-size:14px;font-weight:600">USB drive portability</h2>
        <ol style="line-height:1.6;padding-left:18px;margin:0;font-size:13px">
          <li>Copy <code>Offline-Toolbox</code> onto any exFAT, FAT32, or NTFS USB drive.</li>
          <li>Run <code>start.bat</code> on Windows or <code>./start.sh</code> on macOS and Linux.</li>
          <li>Drop extra <code>.zim</code> files into <code>data/zims/</code> or books into <code>data/ebooks/books/</code>.</li>
        </ol>
      </div>

      <div class="card">
        <h2 style="margin:0 0 8px;font-size:14px;font-weight:600">Bootable rescue Linux (optional)</h2>
        <ol style="line-height:1.6;padding-left:18px;margin:0;font-size:13px">
          <li>Install Ventoy onto a USB stick so it remains a standard data drive with multi-boot ISO support.</li>
          <li>Add a compact rescue ISO (Alpine Extended or TinyCore) alongside <code>Offline-Toolbox</code> on the main partition.</li>
        </ol>
      </div>
    </div>
  `;

  document.getElementById('btnSelfTest').addEventListener('click', async () => {
    const btn = document.getElementById('btnSelfTest');
    btn.disabled = true;
    btn.textContent = 'Checking...';

    const freshStatus = (await ctx.refreshStatus()) || status;
    const freshStorage = freshStatus.storage || storage;
    const freshKiwix = freshStatus.kiwix || kiwix;

    let vaultReachable = false;
    try {
      await ctx.api('/api/vault/status');
      vaultReachable = true;
    } catch {
      vaultReachable = false;
    }

    const externalRefs = Array.from(document.querySelectorAll('link[href], script[src]')).filter((el) =>
      /^https?:\/\//i.test(el.getAttribute('href') || el.getAttribute('src') || '')
    );

    const checks = [
      { name: 'Zero external script or stylesheet references', pass: externalRefs.length === 0, detail: `${externalRefs.length} external` },
      { name: `Workspace under ${freshStorage.budgetFormatted || '700 MB'}`, pass: Boolean(freshStorage.withinBudget), detail: freshStorage.totalFormatted || '—' },
      { name: 'Local Kiwix wiki engine running', pass: Boolean(freshKiwix.running), detail: `${freshKiwix.zims?.length || 0} ZIMs` },
      { name: 'SQLite FTS5 search index populated', pass: (freshStatus.index?.total || 0) > 0, detail: `${Number(freshStatus.index?.total || 0).toLocaleString()} docs` },
      { name: 'Local E-Books available', pass: (freshStatus.counts?.ebooks || 0) > 0, detail: `${freshStatus.counts?.ebooks || 0} books` },
      { name: 'Local AES-256 vault API reachable', pass: vaultReachable, detail: vaultReachable ? 'OK' : 'Error' },
    ];

    const passed = checks.filter((c) => c.pass).length;
    document.getElementById('selfTestResult').innerHTML = `
      <div class="card">
        <div class="flex-between mb-2">
          <h2 style="margin:0;font-size:14px;font-weight:600">Readiness check</h2>
          <span class="badge ${passed === checks.length ? 'badge-ok' : 'badge-high'}">${passed} / ${checks.length} passed</span>
        </div>
        <div class="check-list">
          ${checks
            .map(
              (c) => `
              <div class="check-row">
                <div><span>${ctx.escapeHtml(c.name)}</span> <span class="muted tabular" style="margin-left:8px;font-size:12px">${ctx.escapeHtml(c.detail)}</span></div>
                <span class="check-status ${c.pass ? 'pass' : 'fail'}">${c.pass ? ICON_CHECK : ICON_FAIL}<span>${c.pass ? 'Pass' : 'Fail'}</span></span>
              </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    btn.disabled = false;
    btn.textContent = 'Run readiness check';
    ctx.toast(`Readiness check: ${passed}/${checks.length} passed`);
  });
}
