const ICONS = {
  lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  unlock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg>',
  shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z"/><path d="M9.5 12.2l1.8 1.8 3.7-4"/></svg>',
  key: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.9 12.1L20 3"/><path d="M16 7l3 3"/><path d="M19 4l2 2"/></svg>',
  upload: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  fileText: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 17h4"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M4 19h16"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/><path d="M9 7V4h6v3"/></svg>',
  plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
};

function estimatePassphraseStrength(pass) {
  if (!pass) {
    return { level: 0, label: 'Enter passphrase', bits: 0, color: 'var(--border)', hint: 'Use at least 12 characters mixing words, numbers, and symbols.' };
  }
  const hasLower = /[a-z]/.test(pass);
  const hasUpper = /[A-Z]/.test(pass);
  const hasDigit = /[0-9]/.test(pass);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(pass);
  const hasSpace = /\s/.test(pass);

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 32;
  if (hasSpace) pool += 1;
  if (pool === 0) pool = 10;

  // Penalize repeated consecutive chars & low unique ratio
  const uniqueChars = new Set(pass).size;
  const repeatPenalty = uniqueChars < pass.length * 0.5 ? 0.65 : 1;
  const seqPenalty = /^(?:12345|abcdef|qwerty|password|00000)/i.test(pass) ? 0.5 : 1;
  const bits = Math.round(pass.length * Math.log2(pool) * repeatPenalty * seqPenalty);

  const missing = [];
  if (pass.length < 12) missing.push('more length');
  if (!hasUpper) missing.push('uppercase');
  if (!hasDigit) missing.push('digits');
  if (!hasSymbol && !hasSpace) missing.push('symbols or spaces');

  if (pass.length < 6 || bits < 36) {
    return {
      level: 1,
      label: 'Weak',
      bits,
      color: 'var(--danger)',
      hint: pass.length < 6 ? 'Minimum 6 characters required.' : `Add ${missing.slice(0, 2).join(' and ')}.`,
    };
  }
  if (bits < 55) {
    return {
      level: 2,
      label: 'Fair',
      bits,
      color: 'var(--warn)',
      hint: missing.length ? `Consider adding ${missing.slice(0, 2).join(' and ')}.` : 'Longer passphrases resist offline brute-force better.',
    };
  }
  if (bits < 80) {
    return {
      level: 3,
      label: 'Strong',
      bits,
      color: 'var(--accent)',
      hint: 'Solid offline entropy for local AES-256-GCM protection.',
    };
  }
  return {
    level: 4,
    label: 'Very Strong',
    bits,
    color: 'var(--accent)',
    hint: 'High entropy — resistant to offline scrypt guessing attacks.',
  };
}

function renderStrengthMeterHtml(info) {
  const segs = [1, 2, 3, 4]
    .map(
      (n) =>
        `<div style="flex:1;height:4px;border-radius:2px;background:${n <= info.level ? info.color : 'var(--border)'};transition:background 0.15s"></div>`
    )
    .join('');
  return `
    <div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">
      <div style="display:flex;gap:5px">${segs}</div>
      <div class="flex-between" style="font-size:12px">
        <span style="font-weight:600;color:${info.level ? info.color : 'var(--text-muted)'}">${info.label}</span>
        <span class="mono muted" style="font-variant-numeric:tabular-nums">${info.bits > 0 ? `~${info.bits} bits` : ''}</span>
      </div>
      <div class="muted" style="font-size:11.5px">${info.hint}</div>
    </div>
  `;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function renderEncryption(ctx) {
  let status = await ctx.api('/api/vault/status');
  let activeNote = null;
  let searchQuery = '';
  let showChangePass = false;
  let pendingDeleteId = null;

  let autoLockMinutes = Number(localStorage.getItem('ot_vault_autolock') ?? '15');
  if (![0, 5, 15, 30].includes(autoLockMinutes)) autoLockMinutes = 15;
  let lastActivityAt = Date.now();
  let autoLockInterval = null;
  let lockingInProgress = false;

  const touchActivity = () => {
    lastActivityAt = Date.now();
  };

  document.addEventListener('pointerdown', touchActivity, { passive: true });
  document.addEventListener('keydown', touchActivity, { passive: true });
  document.addEventListener('input', touchActivity, { passive: true });

  function updateAutoLockCountdown() {
    const el = document.getElementById('vaultAutoLockCountdown');
    if (!status.unlocked || autoLockMinutes === 0) {
      if (el) el.textContent = autoLockMinutes === 0 ? 'Manual' : '';
      return;
    }
    const totalMs = autoLockMinutes * 60 * 1000;
    const remainingMs = Math.max(0, totalMs - (Date.now() - lastActivityAt));
    const secs = Math.ceil(remainingMs / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    if (el) el.textContent = `${mm}:${ss}`;

    if (remainingMs <= 0 && !lockingInProgress) {
      lockingInProgress = true;
      activeNote = null;
      showChangePass = false;
      ctx
        .api('/api/vault/lock', { method: 'POST' })
        .then(async () => {
          ctx.toast('Vault auto-locked due to inactivity.');
          await refresh();
        })
        .catch(() => {})
        .finally(() => {
          lockingInProgress = false;
        });
    }
  }

  autoLockInterval = setInterval(updateAutoLockCountdown, 1000);

  ctx.onCleanup(() => {
    clearInterval(autoLockInterval);
    document.removeEventListener('pointerdown', touchActivity);
    document.removeEventListener('keydown', touchActivity);
    document.removeEventListener('input', touchActivity);
  });

  async function refresh() {
    status = await ctx.api('/api/vault/status');
    lastActivityAt = Date.now();
    await ctx.refreshStatus();
    render();
  }

  async function encryptDroppedFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    let savedCount = 0;
    for (const file of files) {
      try {
        const contentBase64 = await fileToBase64(file);
        await ctx.api('/api/vault/items', {
          method: 'POST',
          body: JSON.stringify({
            kind: 'file',
            name: file.name,
            mimeType: file.type || 'application/octet-stream',
            contentBase64,
          }),
        });
        savedCount += 1;
      } catch (err) {
        ctx.toast(`Failed to encrypt ${file.name}: ${err.message}`);
      }
    }
    if (savedCount > 0) {
      ctx.toast(
        savedCount === 1
          ? `Encrypted "${files[0].name}" into vault`
          : `Encrypted ${savedCount} files into vault`
      );
      await refresh();
    }
  }

  function renderVaultTable() {
    const tbody = document.getElementById('vaultItemsTbody');
    const countLabel = document.getElementById('vaultItemCount');
    if (!tbody) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = (status.items || []).filter((it) => {
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.kind.toLowerCase().includes(q) ||
        (it.mimeType || '').toLowerCase().includes(q)
      );
    });

    if (countLabel) {
      countLabel.textContent = q
        ? `${filtered.length} of ${status.items.length}`
        : `${status.items.length}`;
    }

    if (status.items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted" style="padding:20px 12px">Vault is empty. Save an encrypted note or drop files into the encryption zone.</td></tr>`;
      return;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted" style="padding:20px 12px">No vault items matching "${ctx.escapeHtml(searchQuery)}".</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((it) => {
        const isConfirming = pendingDeleteId === it.id;
        return `
        <tr class="row-clickable" tabindex="0" data-open-vault="${ctx.escapeHtml(it.id)}" data-kind="${ctx.escapeHtml(it.kind)}">
          <td>
            <div style="font-weight:500">${ctx.escapeHtml(it.name)}</div>
            <div class="muted" style="font-size:12px">${new Date(it.updatedAt || it.createdAt).toLocaleString()}</div>
          </td>
          <td class="muted">${it.kind === 'note' ? 'Note' : 'File'}</td>
          <td class="muted" style="white-space:nowrap">${formatSize(it.size || 0)}</td>
          <td>
            <div class="flex-row" style="gap:6px;flex-wrap:nowrap">
              ${
                isConfirming
                  ? `<button class="btn btn-sm btn-danger" data-row-action="1" data-confirm-del="${ctx.escapeHtml(it.id)}">Confirm</button>
                     <button class="btn btn-sm" data-row-action="1" data-cancel-del="1">Cancel</button>`
                  : `<button class="btn btn-sm btn-danger" data-row-action="1" data-ask-del="${ctx.escapeHtml(it.id)}" title="Delete from vault">${ICONS.trash}</button>`
              }
            </div>
          </td>
        </tr>`;
      })
      .join('');

    tbody.querySelectorAll('[data-row-action]').forEach((el) => {
      el.addEventListener('click', (e) => e.stopPropagation());
    });

    tbody.querySelectorAll('tr[data-open-vault]').forEach((row) => {
      const openItem = async () => {
        try {
          const { item } = await ctx.api(`/api/vault/items/${encodeURIComponent(row.dataset.openVault)}`);
          if (item.kind === 'note') {
            activeNote = item;
            render();
          } else {
            const bin = atob(item.dataBase64);
            const arr = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            const blob = new Blob([arr], { type: item.mimeType || 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = item.name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            ctx.toast(`Decrypted "${item.name}"`);
          }
        } catch (err) {
          ctx.toast(err.message);
        }
      };
      row.addEventListener('click', openItem);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem();
        }
      });
    });

    tbody.querySelectorAll('[data-ask-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDeleteId = btn.dataset.askDel;
        renderVaultTable();
      });
    });

    tbody.querySelectorAll('[data-cancel-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDeleteId = null;
        renderVaultTable();
      });
    });

    tbody.querySelectorAll('[data-confirm-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.confirmDel;
        try {
          await ctx.api(`/api/vault/items/${encodeURIComponent(id)}`, { method: 'DELETE' });
          if (activeNote?.id === id) activeNote = null;
          pendingDeleteId = null;
          ctx.toast('Removed item from vault');
          await refresh();
        } catch (err) {
          ctx.toast(err.message);
        }
      });
    });
  }

  function render() {
    // 1. Uninitialized State
    if (!status.initialized) {
      ctx.main.innerHTML = `
        <div class="page-header">
          <div class="page-title-row">
            <h1 class="page-title">Encrypted Vault</h1>
            <span class="page-count">${ctx.escapeHtml(status.algorithm)}</span>
          </div>
          <span class="badge badge-low">Not initialized</span>
        </div>

        <div class="card" style="max-width:520px">
          <h3 style="margin:0 0 6px;display:flex;align-items:center;gap:8px">${ICONS.lock} Initialize Master Passphrase</h3>
          <p class="muted" style="font-size:13px;margin:0 0 16px;line-height:1.5">
            Set a strong local passphrase (minimum 6 characters). There is no remote recovery—store a written backup in a physically secure location.
          </p>
          <div style="display:flex;flex-direction:column;gap:12px">
            <div>
              <label style="font-size:12.5px;font-weight:600;display:block;margin-bottom:5px">Master Passphrase</label>
              <input type="password" id="vaultPass1" class="input" autocomplete="new-password" placeholder="Enter passphrase..." />
              <div id="initStrengthBox">${renderStrengthMeterHtml(estimatePassphraseStrength(''))}</div>
            </div>
            <div>
              <label style="font-size:12.5px;font-weight:600;display:block;margin-bottom:5px">Confirm Passphrase</label>
              <input type="password" id="vaultPass2" class="input" autocomplete="new-password" placeholder="Re-enter passphrase..." />
            </div>
            <div class="flex-row" style="margin-top:4px">
              <button class="btn btn-primary" id="btnInitVault">${ICONS.shield} Create Encrypted Vault</button>
            </div>
          </div>
        </div>
      `;

      const p1El = document.getElementById('vaultPass1');
      const strengthBox = document.getElementById('initStrengthBox');
      p1El.addEventListener('input', () => {
        strengthBox.innerHTML = renderStrengthMeterHtml(estimatePassphraseStrength(p1El.value));
      });

      const doInit = async () => {
        const p1 = p1El.value;
        const p2 = document.getElementById('vaultPass2').value;
        if (p1.length < 6) return ctx.toast('Passphrase must be at least 6 characters.');
        if (p1 !== p2) return ctx.toast('Passphrases do not match.');
        try {
          await ctx.api('/api/vault/init', { method: 'POST', body: JSON.stringify({ password: p1 }) });
          ctx.toast('Vault initialized and unlocked');
          await refresh();
        } catch (err) {
          ctx.toast(err.message);
        }
      };

      document.getElementById('btnInitVault').addEventListener('click', doInit);
      document.getElementById('vaultPass2').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doInit();
      });
      return;
    }

    // 2. Locked State
    if (!status.unlocked) {
      ctx.main.innerHTML = `
        <div class="page-header">
          <div class="page-title-row">
            <h1 class="page-title">Encrypted Vault</h1>
            <span class="page-count">${status.itemCount} encrypted</span>
          </div>
          <span class="badge badge-high">Locked</span>
        </div>

        <div class="card" style="max-width:460px">
          <h3 style="margin:0 0 8px;display:flex;align-items:center;gap:8px">${ICONS.key} Unlock Vault</h3>
          <p class="muted" style="font-size:13px;margin:0 0 14px">Enter your master passphrase to derive the AES-256 key in memory.</p>
          <input type="password" id="vaultUnlockPass" class="input" autocomplete="current-password" placeholder="Master passphrase..." />
          <div class="flex-row mt-2">
            <button class="btn btn-primary" id="btnUnlockVault">${ICONS.unlock} Unlock</button>
          </div>
        </div>
      `;

      const passInput = document.getElementById('vaultUnlockPass');
      passInput.focus();
      const unlock = async () => {
        const password = passInput.value;
        if (!password) return ctx.toast('Enter your master passphrase.');
        try {
          await ctx.api('/api/vault/unlock', { method: 'POST', body: JSON.stringify({ password }) });
          ctx.toast('Vault unlocked');
          await refresh();
        } catch (err) {
          ctx.toast(err.message);
        }
      };
      document.getElementById('btnUnlockVault').addEventListener('click', unlock);
      passInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') unlock();
      });
      return;
    }

    // 3. Unlocked State
    ctx.main.innerHTML = `
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">Encrypted Vault</h1>
          <span class="page-count">${status.items.length} items</span>
        </div>
        <div class="flex-row" style="gap:8px">
          <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface);font-size:12px">
            <span class="muted" style="display:inline-flex;align-items:center;gap:4px">${ICONS.clock} Auto-lock</span>
            <select id="vaultAutoLockSelect" style="border:none;background:transparent;color:var(--text);font-size:12px;font-weight:600;outline:none;cursor:pointer">
              <option value="5" ${autoLockMinutes === 5 ? 'selected' : ''}>5 min</option>
              <option value="15" ${autoLockMinutes === 15 ? 'selected' : ''}>15 min</option>
              <option value="30" ${autoLockMinutes === 30 ? 'selected' : ''}>30 min</option>
              <option value="0" ${autoLockMinutes === 0 ? 'selected' : ''}>Manual</option>
            </select>
            <span id="vaultAutoLockCountdown" class="mono muted" style="font-size:11.5px;font-variant-numeric:tabular-nums;min-width:38px;text-align:right"></span>
          </div>
          <button class="btn" id="btnToggleChangePass">${ICONS.key} Change Passphrase</button>
          <button class="btn btn-danger" id="btnLockVault">${ICONS.lock} Lock Vault</button>
        </div>
      </div>

      ${
        showChangePass
          ? `<div class="card mb-2" style="border-color:var(--accent)">
              <div class="flex-between mb-2">
                <h3 style="margin:0;display:flex;align-items:center;gap:8px">${ICONS.key} Change Master Passphrase</h3>
                <button class="btn btn-sm" id="btnCloseChangePass">Close</button>
              </div>
              <p class="muted" style="font-size:13px;margin:0 0 14px">
                Generates a new 32-byte salt and atomically re-encrypts all <span class="mono">${status.items.length}</span> vault item${status.items.length === 1 ? '' : 's'} with your new key.
              </p>
              <div class="grid-3" style="align-items:start">
                <div>
                  <label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">Current Passphrase</label>
                  <input type="password" id="cpCurrent" class="input" autocomplete="current-password" placeholder="Current passphrase" />
                </div>
                <div>
                  <label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">New Passphrase</label>
                  <input type="password" id="cpNew1" class="input" autocomplete="new-password" placeholder="New passphrase (min 6 chars)" />
                  <div id="cpStrengthBox">${renderStrengthMeterHtml(estimatePassphraseStrength(''))}</div>
                </div>
                <div>
                  <label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">Confirm New Passphrase</label>
                  <input type="password" id="cpNew2" class="input" autocomplete="new-password" placeholder="Confirm new passphrase" />
                  <button class="btn btn-primary mt-2" id="btnSubmitChangePass" style="width:100%">Re-Encrypt Vault</button>
                </div>
              </div>
            </div>`
          : ''
      }

      <div class="grid-2" style="align-items:start">
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="flex-between mb-2">
              <h3 style="margin:0">${activeNote ? 'Edit Encrypted Note' : 'New Encrypted Note'}</h3>
              ${activeNote ? `<button class="btn btn-sm" id="btnNewNote">${ICONS.plus} New</button>` : ''}
            </div>
            <input type="text" id="noteName" class="input mb-2" placeholder="Note title (e.g., Medical IDs, Radio Keys, Passwords)" value="${ctx.escapeHtml(activeNote?.name || '')}" />
            <textarea id="noteBody" class="textarea mono" style="min-height:175px;font-size:13px" placeholder="Sensitive text encrypted with AES-256-GCM before writing to disk...">${ctx.escapeHtml(activeNote?.text || '')}</textarea>
            <div class="flex-between mt-2">
              <span class="muted" style="font-size:12px">Stored as authenticated .otv ciphertext</span>
              <button class="btn btn-primary" id="btnSaveNote">${ICONS.lock} ${activeNote ? 'Update Note' : 'Encrypt & Save'}</button>
            </div>
          </div>

          <div class="card">
            <h3 style="margin:0 0 10px">Encrypt Files</h3>
            <input type="file" id="vaultFileUpload" class="hidden" multiple />
            <div id="vaultDropzone" tabindex="0" role="button" style="border:1.5px dashed var(--border);border-radius:10px;padding:24px 16px;text-align:center;cursor:pointer;background:var(--surface-alt);transition:border-color 0.15s,background 0.15s">
              <div style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:8px;border:1px solid var(--border);background:var(--surface);margin-bottom:8px;color:var(--text-muted)">
                ${ICONS.upload}
              </div>
              <div style="font-weight:600;font-size:13.5px">Drop files here to encrypt, or click to browse</div>
              <div class="muted" style="font-size:12px;margin-top:4px">PDFs, images, keyfiles, or documents — AES-256-GCM encrypted on save</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex-between mb-2">
            <h3 style="margin:0">Vault Contents <span class="muted mono" id="vaultItemCount" style="font-size:13px;font-weight:500;font-variant-numeric:tabular-nums"></span></h3>
          </div>
          <div style="position:relative;margin-bottom:12px">
            <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text-muted);display:inline-flex;pointer-events:none">${ICONS.search}</span>
            <input type="search" id="vaultSearchInput" class="input" style="padding-left:34px" placeholder="Filter vault items by name or type..." value="${ctx.escapeHtml(searchQuery)}" />
          </div>
          <div style="overflow-x:auto">
            <table class="data-table">
              <thead><tr><th>Name</th><th>Type</th><th>Size</th><th>Actions</th></tr></thead>
              <tbody id="vaultItemsTbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    updateAutoLockCountdown();
    renderVaultTable();

    document.getElementById('vaultAutoLockSelect').addEventListener('change', (e) => {
      autoLockMinutes = Number(e.target.value);
      localStorage.setItem('ot_vault_autolock', String(autoLockMinutes));
      lastActivityAt = Date.now();
      updateAutoLockCountdown();
      ctx.toast(autoLockMinutes === 0 ? 'Auto-lock set to manual' : `Auto-lock set to ${autoLockMinutes} minutes`);
    });

    document.getElementById('btnToggleChangePass').addEventListener('click', () => {
      showChangePass = !showChangePass;
      render();
    });

    document.getElementById('btnCloseChangePass')?.addEventListener('click', () => {
      showChangePass = false;
      render();
    });

    const cpNew1 = document.getElementById('cpNew1');
    if (cpNew1) {
      const cpStrengthBox = document.getElementById('cpStrengthBox');
      cpNew1.addEventListener('input', () => {
        cpStrengthBox.innerHTML = renderStrengthMeterHtml(estimatePassphraseStrength(cpNew1.value));
      });
      document.getElementById('btnSubmitChangePass').addEventListener('click', async () => {
        const currentPassword = document.getElementById('cpCurrent').value;
        const newPassword = cpNew1.value;
        const confirmPassword = document.getElementById('cpNew2').value;
        if (!currentPassword) return ctx.toast('Enter your current passphrase.');
        if (newPassword.length < 6) return ctx.toast('New passphrase must be at least 6 characters.');
        if (newPassword !== confirmPassword) return ctx.toast('New passphrases do not match.');
        try {
          const res = await ctx.api('/api/vault/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword }),
          });
          showChangePass = false;
          ctx.toast(`Passphrase updated (${res.reencryptedCount} item${res.reencryptedCount === 1 ? '' : 's'} re-encrypted)`);
          await refresh();
        } catch (err) {
          ctx.toast(err.message);
        }
      });
    }

    document.getElementById('btnLockVault').addEventListener('click', async () => {
      activeNote = null;
      showChangePass = false;
      await ctx.api('/api/vault/lock', { method: 'POST' });
      ctx.toast('Vault locked — encryption key wiped from memory');
      await refresh();
    });

    document.getElementById('btnNewNote')?.addEventListener('click', () => {
      activeNote = null;
      render();
    });

    document.getElementById('btnSaveNote').addEventListener('click', async () => {
      const name = document.getElementById('noteName').value.trim();
      const text = document.getElementById('noteBody').value;
      if (!name) return ctx.toast('Enter a note title');
      try {
        await ctx.api('/api/vault/items', {
          method: 'POST',
          body: JSON.stringify({ id: activeNote?.id, kind: 'note', name, text }),
        });
        activeNote = null;
        ctx.toast(`Encrypted "${name}" with AES-256-GCM`);
        await refresh();
      } catch (err) {
        ctx.toast(err.message);
      }
    });

    const searchInput = document.getElementById('vaultSearchInput');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderVaultTable();
    });

    const fileInput = document.getElementById('vaultFileUpload');
    const dropzone = document.getElementById('vaultDropzone');
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--accent)';
      dropzone.style.background = 'var(--accent-soft)';
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.style.borderColor = 'var(--border)';
      dropzone.style.background = 'var(--surface-alt)';
    });
    dropzone.addEventListener('drop', async (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--border)';
      dropzone.style.background = 'var(--surface-alt)';
      await encryptDroppedFiles(e.dataTransfer?.files);
    });
    fileInput.addEventListener('change', async () => {
      await encryptDroppedFiles(fileInput.files);
      fileInput.value = '';
    });
  }

  render();
}
