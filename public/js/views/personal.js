const ICONS = {
  upload: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
  filePlus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6"/><path d="M9 14h6"/></svg>',
  fileText: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 17h4"/></svg>',
  edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  save: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>',
  lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M4 19h16"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/><path d="M9 7V4h6v3"/></svg>',
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
};

const EDITABLE_EXTS = new Set(['.md', '.txt', '.json', '.csv']);

const DOC_TEMPLATES = {
  blank: { name: 'Emergency-Notes.md', text: '# Emergency Notes\n\n- ' },
  contacts: {
    name: 'Emergency-Contacts.md',
    text: '# Emergency Contacts\n\n## Out-of-Area Contact\n- Name:\n- Phone:\n- Address:\n\n## Local Rally Points\n- Primary:\n- Secondary:\n\n## Radio Frequencies\n- Family FRS/GMRS Channel:\n',
  },
  medical: {
    name: 'Medical-Summary.md',
    text: '# Household Medical Summary\n\n## Member 1\n- Blood Type:\n- Allergies:\n- Medications & Dosages:\n- Medical Conditions:\n',
  },
};

function isEditableFile(file) {
  if (!file) return false;
  const ext = (file.ext || (file.name ? file.name.slice(file.name.lastIndexOf('.')) : '')).toLowerCase();
  return EDITABLE_EXTS.has(ext);
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

export async function renderPersonal(ctx) {
  let { files } = await ctx.api('/api/personal/files');
  let previewFile = null; // { path, name, ext, url, isImage, isPdf, text, editable }
  let isEditing = false;
  let draftText = '';
  let filterQuery = '';
  let showCreateForm = false;
  let vaultActionPath = null; // path currently showing Copy vs Move bar
  let pendingDeletePath = null;

  async function refresh() {
    const res = await ctx.api('/api/personal/files');
    files = res.files || [];
    await ctx.refreshStatus();
    render();
  }

  async function openPreview(rel) {
    const meta = files.find((f) => f.path === rel);
    if (!meta) return;
    const url = `/api/personal/raw/${encodeURIComponent(rel)}`;
    isEditing = false;
    draftText = '';
    if (meta.mimeType.startsWith('image/')) {
      previewFile = { path: meta.path, name: meta.name, ext: meta.ext, url, isImage: true, editable: false };
    } else if (meta.mimeType === 'application/pdf') {
      previewFile = { path: meta.path, name: meta.name, ext: meta.ext, url, isPdf: true, editable: false };
    } else {
      const text = await fetch(url, { cache: 'no-store' }).then((r) => r.text());
      previewFile = {
        path: meta.path,
        name: meta.name,
        ext: meta.ext,
        url,
        text,
        editable: isEditableFile(meta),
      };
    }
    render();
  }

  async function uploadFiles(fileList) {
    const list = Array.from(fileList || []);
    if (!list.length) return;
    let savedCount = 0;
    for (const file of list) {
      try {
        const contentBase64 = await fileToBase64(file);
        await ctx.api('/api/personal/files', {
          method: 'POST',
          body: JSON.stringify({ name: file.name, contentBase64 }),
        });
        savedCount += 1;
      } catch (err) {
        ctx.toast(`Upload failed for ${file.name}: ${err.message}`);
      }
    }
    if (savedCount > 0) {
      ctx.toast(savedCount === 1 ? `Saved "${list[0].name}"` : `Uploaded ${savedCount} files`);
      await refresh();
    }
  }

  async function encryptToVault(relPath, deleteOriginal) {
    try {
      await ctx.api('/api/personal/encrypt-to-vault', {
        method: 'POST',
        body: JSON.stringify({ path: relPath, deleteOriginal }),
      });
      vaultActionPath = null;
      if (deleteOriginal && previewFile?.path === relPath) {
        previewFile = null;
        isEditing = false;
      }
      ctx.toast(
        deleteOriginal
          ? `Moved "${relPath}" to AES-256 Vault (plaintext deleted)`
          : `Copied "${relPath}" to AES-256 Vault`
      );
      await refresh();
    } catch (err) {
      ctx.toast(err.message);
    }
  }

  function renderFileList() {
    const tbody = document.getElementById('personalFilesTbody');
    const countEl = document.getElementById('personalFilesCount');
    if (!tbody) return;

    const q = filterQuery.trim().toLowerCase();
    const filtered = files.filter((f) => !q || f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q));

    if (countEl) {
      countEl.textContent = q ? `${filtered.length} of ${files.length}` : `${files.length}`;
    }

    if (files.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" class="muted" style="padding:20px 12px">No personal files stored yet. Upload files or create a new document.</td></tr>`;
      return;
    }
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" class="muted" style="padding:20px 12px">No files matching "${ctx.escapeHtml(filterQuery)}".</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((f) => {
        const isSelected = previewFile?.path === f.path;
        const isDelConfirm = pendingDeletePath === f.path;
        const isVaultConfirm = vaultActionPath === f.path;
        return `
        <tr class="row-clickable" tabindex="0" data-preview="${ctx.escapeHtml(f.path)}" style="${isSelected ? 'background:var(--accent-soft)' : ''}">
          <td>
            <div style="font-weight:500">${ctx.escapeHtml(f.name)}</div>
            <div class="muted" style="font-size:12px">${new Date(f.modifiedAt).toLocaleString()}</div>
          </td>
          <td class="muted" style="white-space:nowrap">${formatSize(f.size)}</td>
          <td>
            <div class="flex-row" style="gap:6px;flex-wrap:nowrap">
              <a class="btn btn-sm" data-row-action="1" href="/api/personal/raw/${encodeURIComponent(f.path)}?download=1" title="Download">${ICONS.download}</a>
              <button class="btn btn-sm" data-row-action="1" data-vault-prompt="${ctx.escapeHtml(f.path)}" title="Encrypt into AES-256 Vault">${ICONS.lock}</button>
              ${
                isDelConfirm
                  ? `<button class="btn btn-sm btn-danger" data-row-action="1" data-del-confirm="${ctx.escapeHtml(f.path)}">Confirm</button>
                     <button class="btn btn-sm" data-row-action="1" data-del-cancel="1">Cancel</button>`
                  : `<button class="btn btn-sm btn-danger" data-row-action="1" data-del-ask="${ctx.escapeHtml(f.path)}" title="Delete">${ICONS.trash}</button>`
              }
            </div>
          </td>
        </tr>
        ${
          isVaultConfirm
            ? `<tr>
                <td colspan="3" style="background:var(--surface-alt);padding:10px 12px">
                  <div class="flex-between" style="gap:8px">
                    <span style="font-size:12.5px"><strong>Encrypt "${ctx.escapeHtml(f.name)}"</strong> into AES-256 Vault:</span>
                    <div class="flex-row" style="gap:6px">
                      <button class="btn btn-sm btn-primary" data-vault-copy="${ctx.escapeHtml(f.path)}">Copy to Vault</button>
                      <button class="btn btn-sm btn-danger" data-vault-move="${ctx.escapeHtml(f.path)}">Move to Vault (delete plaintext)</button>
                      <button class="btn btn-sm" data-vault-cancel="1">Cancel</button>
                    </div>
                  </div>
                </td>
              </tr>`
            : ''
        }`;
      })
      .join('');

    tbody.querySelectorAll('[data-row-action]').forEach((el) => {
      el.addEventListener('click', (e) => e.stopPropagation());
    });

    tbody.querySelectorAll('tr[data-preview]').forEach((row) => {
      row.addEventListener('click', () => openPreview(row.dataset.preview));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPreview(row.dataset.preview);
        }
      });
    });

    tbody.querySelectorAll('[data-vault-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vaultActionPath = vaultActionPath === btn.dataset.vaultPrompt ? null : btn.dataset.vaultPrompt;
        pendingDeletePath = null;
        renderFileList();
      });
    });

    tbody.querySelectorAll('[data-vault-copy]').forEach((btn) => {
      btn.addEventListener('click', () => encryptToVault(btn.dataset.vaultCopy, false));
    });

    tbody.querySelectorAll('[data-vault-move]').forEach((btn) => {
      btn.addEventListener('click', () => encryptToVault(btn.dataset.vaultMove, true));
    });

    tbody.querySelectorAll('[data-vault-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vaultActionPath = null;
        renderFileList();
      });
    });

    tbody.querySelectorAll('[data-del-ask]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDeletePath = btn.dataset.delAsk;
        vaultActionPath = null;
        renderFileList();
      });
    });

    tbody.querySelectorAll('[data-del-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDeletePath = null;
        renderFileList();
      });
    });

    tbody.querySelectorAll('[data-del-confirm]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rel = btn.dataset.delConfirm;
        try {
          await ctx.api(`/api/personal/files/${encodeURIComponent(rel)}`, { method: 'DELETE' });
          if (previewFile?.path === rel) {
            previewFile = null;
            isEditing = false;
          }
          pendingDeletePath = null;
          ctx.toast(`Deleted "${rel}"`);
          await refresh();
        } catch (err) {
          ctx.toast(err.message);
        }
      });
    });
  }

  function render() {
    ctx.main.innerHTML = `
      <div class="page-header">
        <div class="page-title-row">
          <h1 class="page-title">Personal Files</h1>
          <span class="page-count">${files.length}</span>
        </div>
        <div class="flex-row">
          <input type="file" id="personalUploadInput" class="hidden" multiple />
          <button class="btn btn-primary" id="btnToggleCreateDoc">${ICONS.filePlus} New Document</button>
          <button class="btn" id="btnUploadPersonal">${ICONS.upload} Upload Files</button>
        </div>
      </div>

      ${
        showCreateForm
          ? `<div class="card mb-2" style="border-color:var(--accent)">
              <div class="flex-between mb-2">
                <h3 style="margin:0;display:flex;align-items:center;gap:8px">${ICONS.filePlus} Create New Document</h3>
                <div class="flex-row" style="gap:6px">
                  <span class="muted" style="font-size:12px">Template:</span>
                  <button class="btn btn-sm" data-tpl="blank">Blank</button>
                  <button class="btn btn-sm" data-tpl="contacts">Contacts</button>
                  <button class="btn btn-sm" data-tpl="medical">Medical</button>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px">
                <input type="text" id="newDocName" class="input" value="Emergency-Notes.md" placeholder="Filename (e.g., Emergency-Contacts.md)" />
                <textarea id="newDocBody" class="textarea mono" style="min-height:150px;font-size:13px"># Emergency Notes\n\n- </textarea>
                <div class="flex-row">
                  <button class="btn btn-primary" id="btnSaveNewDoc">${ICONS.save} Save Document</button>
                  <button class="btn" id="btnCancelNewDoc">Cancel</button>
                </div>
              </div>
            </div>`
          : ''
      }

      <div class="grid-2" style="align-items:start">
        <div style="display:flex;flex-direction:column;gap:16px">
          <div id="personalDropzone" tabindex="0" role="button" style="border:1.5px dashed var(--border);border-radius:10px;padding:18px 16px;text-align:center;cursor:pointer;background:var(--surface);transition:border-color 0.15s,background 0.15s">
            <div style="display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:13.5px">
              ${ICONS.upload} Drop files here to store locally, or click to browse
            </div>
            <div class="muted" style="font-size:12px;margin-top:3px">Supports Markdown, text, JSON, CSV, PDF, and images</div>
          </div>

          <div class="card">
            <div class="flex-between mb-2">
              <h3 style="margin:0">Stored Files <span class="muted mono" id="personalFilesCount" style="font-size:13px;font-weight:500;font-variant-numeric:tabular-nums"></span></h3>
            </div>
            <div style="position:relative;margin-bottom:12px">
              <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text-muted);display:inline-flex;pointer-events:none">${ICONS.search}</span>
              <input type="search" id="personalFilterInput" class="input" style="padding-left:34px" placeholder="Filter by filename..." value="${ctx.escapeHtml(filterQuery)}" />
            </div>
            <div style="overflow-x:auto">
              <table class="data-table">
                <thead><tr><th>File</th><th>Size</th><th>Actions</th></tr></thead>
                <tbody id="personalFilesTbody"></tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex-between mb-2">
            <div>
              <h3 style="margin:0">${previewFile ? ctx.escapeHtml(previewFile.name) : 'Document Preview'}</h3>
              ${previewFile ? `<div class="muted mono" style="font-size:11.5px;margin-top:2px">${ctx.escapeHtml(previewFile.path)}</div>` : ''}
            </div>
            ${
              previewFile
                ? `<div class="flex-row" style="gap:6px">
                    ${
                      previewFile.editable && !isEditing
                        ? `<button class="btn btn-sm btn-primary" id="btnStartEdit">${ICONS.edit} Edit</button>`
                        : ''
                    }
                    ${
                      isEditing
                        ? `<button class="btn btn-sm btn-primary" id="btnSaveEdit">${ICONS.save} Save</button>
                           <button class="btn btn-sm" id="btnCancelEdit">Cancel</button>`
                        : `<a class="btn btn-sm" href="/api/personal/raw/${encodeURIComponent(previewFile.path)}?download=1">${ICONS.download} Save Copy</a>`
                    }
                  </div>`
                : ''
            }
          </div>

          <div id="personalPreview">
            ${
              !previewFile
                ? '<p class="muted" style="margin:12px 0">Select a file on the left to inspect or edit it inline.</p>'
                : previewFile.isImage
                ? `<img src="${previewFile.url}" style="max-width:100%;border-radius:8px;border:1px solid var(--border)" />`
                : previewFile.isPdf
                ? `<iframe src="${previewFile.url}" style="width:100%;height:500px;border:1px solid var(--border);border-radius:8px"></iframe>`
                : isEditing
                ? `<div>
                    <textarea id="inlineEditorArea" class="textarea mono" style="min-height:420px;font-size:13px;line-height:1.55">${ctx.escapeHtml(draftText)}</textarea>
                    <div class="flex-between mt-1" style="font-size:12px">
                      <span id="editorStats" class="muted mono" style="font-variant-numeric:tabular-nums"></span>
                      <span class="muted">Ctrl+S to save</span>
                    </div>
                  </div>`
                : `<pre style="white-space:pre-wrap;font-family:var(--font-mono);font-size:13px;line-height:1.6;margin:0;max-height:520px;overflow:auto;padding:12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:8px">${ctx.escapeHtml(previewFile.text)}</pre>`
            }
          </div>
        </div>
      </div>
    `;

    renderFileList();

    const fileInput = document.getElementById('personalUploadInput');
    document.getElementById('btnUploadPersonal').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      await uploadFiles(fileInput.files);
      fileInput.value = '';
    });

    const dropzone = document.getElementById('personalDropzone');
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
      dropzone.style.background = 'var(--surface)';
    });
    dropzone.addEventListener('drop', async (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--border)';
      dropzone.style.background = 'var(--surface)';
      await uploadFiles(e.dataTransfer?.files);
    });

    document.getElementById('personalFilterInput').addEventListener('input', (e) => {
      filterQuery = e.target.value;
      renderFileList();
    });

    document.getElementById('btnToggleCreateDoc').addEventListener('click', () => {
      showCreateForm = !showCreateForm;
      render();
      if (showCreateForm) document.getElementById('newDocName')?.focus();
    });

    if (showCreateForm) {
      document.getElementById('btnCancelNewDoc').addEventListener('click', () => {
        showCreateForm = false;
        render();
      });

      ctx.main.querySelectorAll('[data-tpl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tpl = DOC_TEMPLATES[btn.dataset.tpl];
          if (!tpl) return;
          document.getElementById('newDocName').value = tpl.name;
          document.getElementById('newDocBody').value = tpl.text;
        });
      });

      document.getElementById('btnSaveNewDoc').addEventListener('click', async () => {
        let name = document.getElementById('newDocName').value.trim();
        const text = document.getElementById('newDocBody').value;
        if (!name) return ctx.toast('Enter a filename');
        if (!name.includes('.')) name += '.md';
        try {
          const { file } = await ctx.api('/api/personal/files', {
            method: 'POST',
            body: JSON.stringify({ name, text }),
          });
          showCreateForm = false;
          ctx.toast(`Created "${file.name}"`);
          await refresh();
          await openPreview(file.path);
        } catch (err) {
          ctx.toast(err.message);
        }
      });
    }

    document.getElementById('btnStartEdit')?.addEventListener('click', () => {
      if (!previewFile) return;
      isEditing = true;
      draftText = previewFile.text || '';
      render();
      document.getElementById('inlineEditorArea')?.focus();
    });

    const saveInlineEdit = async () => {
      if (!previewFile || !isEditing) return;
      const area = document.getElementById('inlineEditorArea');
      const nextText = area ? area.value : draftText;
      try {
        await ctx.api('/api/personal/files', {
          method: 'PUT',
          body: JSON.stringify({ path: previewFile.path, name: previewFile.name, text: nextText }),
        });
        previewFile.text = nextText;
        draftText = nextText;
        isEditing = false;
        ctx.toast(`Saved "${previewFile.name}"`);
        await refresh();
      } catch (err) {
        ctx.toast(err.message);
      }
    };

    document.getElementById('btnSaveEdit')?.addEventListener('click', saveInlineEdit);
    document.getElementById('btnCancelEdit')?.addEventListener('click', () => {
      isEditing = false;
      render();
    });

    const editorArea = document.getElementById('inlineEditorArea');
    if (editorArea) {
      const updateStats = () => {
        draftText = editorArea.value;
        const lines = draftText.split('\n').length;
        const dirty = draftText !== (previewFile?.text || '');
        const statsEl = document.getElementById('editorStats');
        if (statsEl) {
          statsEl.textContent = `${lines} lines · ${draftText.length} chars${dirty ? ' · Unsaved changes' : ''}`;
        }
      };
      updateStats();
      editorArea.addEventListener('input', updateStats);
      editorArea.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          saveInlineEdit();
        }
      });
    }
  }

  render();
}
