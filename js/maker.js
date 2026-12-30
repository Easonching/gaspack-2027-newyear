/* ==========================================================================
   GASPACK ENERGY 2027 — Personalized Link Generator Controller (/make.html)
   ========================================================================== */

(function () {
  'use strict';

  const codec = window.GaspackCardCodec;
  const STORAGE_KEY = 'gaspack_2027_maker_prefs_v1';

  // Detect default card base URL cleanly (handles /make.html or /make)
  function detectDefaultBaseUrl() {
    const url = new URL(window.location.href);
    const path = url.pathname.replace(/\/make(\.html)?\/?$/i, '/');
    return url.origin + path;
  }

  // State
  const state = {
    senderZh: codec.DEFAULT_SENDER_ZH,
    senderEn: codec.DEFAULT_SENDER_EN,
    template: 'offshore',
    baseUrl: detectDefaultBaseUrl(),
    mode: 'batch',
    copiedSet: new Set()
  };

  // Load saved preferences
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved.senderZh) state.senderZh = saved.senderZh;
    if (saved.senderEn) state.senderEn = saved.senderEn;
    if (saved.template && codec.TEMPLATES[saved.template]) state.template = saved.template;
    if (saved.customBaseUrl) state.baseUrl = saved.customBaseUrl;
  } catch (e) {
    // ignore storage failures
  }

  function savePrefs() {
    try {
      const customBaseUrl = baseUrlInput.value.trim();
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          senderZh: state.senderZh,
          senderEn: state.senderEn,
          template: state.template,
          customBaseUrl: customBaseUrl !== detectDefaultBaseUrl() ? customBaseUrl : ''
        })
      );
    } catch (e) {
      // ignore
    }
  }

  // DOM References
  const senderZhInput = document.getElementById('senderZhInput');
  const senderEnInput = document.getElementById('senderEnInput');
  const baseUrlInput = document.getElementById('baseUrlInput');
  const tplGrid = document.getElementById('templateGrid');
  const tplPreviewZh = document.getElementById('tplPreviewZh');
  const tplPreviewEn = document.getElementById('tplPreviewEn');

  const tabBatch = document.getElementById('tabBatch');
  const tabSingle = document.getElementById('tabSingle');
  const paneBatch = document.getElementById('paneBatch');
  const paneSingle = document.getElementById('paneSingle');

  const batchTextarea = document.getElementById('batchTextarea');
  const loadDemoBtn = document.getElementById('loadDemoBtn');
  const clearBatchBtn = document.getElementById('clearBatchBtn');
  const copyAllBtn = document.getElementById('copyAllBtn');
  const resultsCount = document.getElementById('resultsCount');
  const resultsList = document.getElementById('resultsList');

  const singleNameInput = document.getElementById('singleNameInput');
  const singleNoteInput = document.getElementById('singleNoteInput');
  const singleUrlPreview = document.getElementById('singleUrlPreview');
  const singleCopyWechatBtn = document.getElementById('singleCopyWechatBtn');
  const singleCopyUrlBtn = document.getElementById('singleCopyUrlBtn');
  const singleOpenPreviewLink = document.getElementById('singleOpenPreviewLink');
  const phonePreviewIframe = document.getElementById('phonePreviewIframe');
  const refreshPreviewBtn = document.getElementById('refreshPreviewBtn');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // Render Template Cards
  function renderTemplates() {
    tplGrid.innerHTML = '';
    Object.values(codec.TEMPLATES).forEach(function (tpl) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tpl-option' + (state.template === tpl.id ? ' is-active' : '');
      btn.dataset.tpl = tpl.id;
      btn.innerHTML =
        `<span class="tpl-name">${tpl.labelZh}</span>` +
        `<span class="tpl-sub">${tpl.labelEn}</span>` +
        `<span class="tpl-desc">${tpl.desc}</span>`;
      btn.addEventListener('click', function () {
        state.template = tpl.id;
        savePrefs();
        renderTemplates();
        renderBatchResults();
        updateSingleMode(true);
      });
      tplGrid.appendChild(btn);
    });

    const active = codec.resolveTemplate(state.template);
    tplPreviewZh.textContent = `【${active.headlineZh}】 ${active.bodyZh}`;
    tplPreviewEn.textContent = active.bodyEn;
  }

  function getActiveBaseUrl() {
    const raw = baseUrlInput.value.trim();
    return raw || detectDefaultBaseUrl();
  }

  // Parse Batch Lines: supports `|` `｜` or Tab (`\t`) between name and custom note
  function parseBatchLines(text) {
    const lines = text.split(/\r?\n/);
    const entries = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      let name = line;
      let note = '';
      const sepMatch = line.match(/\s*(?:\||｜|\t)\s*/);
      if (sepMatch) {
        const idx = sepMatch.index;
        name = line.slice(0, idx).trim();
        note = line.slice(idx + sepMatch[0].length).trim();
      }
      if (!name) continue;
      entries.push({ name: name, note: note });
    }
    return entries;
  }

  function buildItemOptions(name, note) {
    return {
      name: name,
      note: note,
      template: state.template,
      senderZh: state.senderZh.trim() || codec.DEFAULT_SENDER_ZH,
      senderEn: state.senderEn.trim() || codec.DEFAULT_SENDER_EN
    };
  }

  function renderBatchResults() {
    const entries = parseBatchLines(batchTextarea.value);
    const baseUrl = getActiveBaseUrl();

    resultsCount.textContent =
      entries.length > 0
        ? `已生成 ${entries.length} 位朋友的专属链接`
        : '在上方输入名单后自动实时生成';
    copyAllBtn.disabled = entries.length === 0;

    if (entries.length === 0) {
      resultsList.innerHTML =
        '<div class="empty-state">每行输入一位朋友的称呼（可选加 <code>| 专属寄语</code>），或点击上方「填入示例名单」快速体验。</div>';
      return;
    }

    resultsList.innerHTML = '';
    entries.forEach(function (entry, index) {
      const opts = buildItemOptions(entry.name, entry.note);
      const url = codec.buildCardUrl(baseUrl, opts);
      const rowKey = `${entry.name}::${entry.note}::${state.template}`;

      const item = document.createElement('div');
      item.className = 'result-item' + (state.copiedSet.has(rowKey) ? ' is-copied' : '');

      const top = document.createElement('div');
      top.className = 'result-top';

      const identity = document.createElement('div');
      identity.className = 'result-identity';

      const idxSpan = document.createElement('span');
      idxSpan.className = 'result-index';
      idxSpan.textContent = String(index + 1).padStart(2, '0');

      const nameSpan = document.createElement('span');
      nameSpan.className = 'result-name';
      nameSpan.textContent = entry.name;

      const copiedPill = document.createElement('span');
      copiedPill.className = 'copied-pill';
      copiedPill.textContent = '已复制 ✓';

      identity.appendChild(idxSpan);
      identity.appendChild(nameSpan);
      identity.appendChild(copiedPill);

      const actions = document.createElement('div');
      actions.className = 'btn-row';

      const btnWechat = document.createElement('button');
      btnWechat.type = 'button';
      btnWechat.className = 'btn btn-gold btn-sm';
      btnWechat.textContent = '复制微信话术';
      btnWechat.addEventListener('click', async function () {
        const msg = codec.buildWeChatMessage(opts, url);
        if (await copyToClipboard(msg)) {
          state.copiedSet.add(rowKey);
          item.classList.add('is-copied');
          showToast(`已复制「${entry.name}」的微信拜年话术与链接`);
        }
      });

      const btnUrl = document.createElement('button');
      btnUrl.type = 'button';
      btnUrl.className = 'btn btn-outline btn-sm';
      btnUrl.textContent = '复制链接';
      btnUrl.addEventListener('click', async function () {
        if (await copyToClipboard(url)) {
          state.copiedSet.add(rowKey);
          item.classList.add('is-copied');
          showToast(`已复制「${entry.name}」的专属链接`);
        }
      });

      const linkPreview = document.createElement('a');
      linkPreview.href = url;
      linkPreview.target = '_blank';
      linkPreview.rel = 'noopener noreferrer';
      linkPreview.className = 'btn btn-ghost btn-sm';
      linkPreview.textContent = '预览';

      actions.appendChild(btnWechat);
      actions.appendChild(btnUrl);
      actions.appendChild(linkPreview);

      top.appendChild(identity);
      top.appendChild(actions);
      item.appendChild(top);

      if (entry.note) {
        const noteDiv = document.createElement('div');
        noteDiv.className = 'result-note';
        noteDiv.textContent = entry.note;
        item.appendChild(noteDiv);
      }

      const urlDiv = document.createElement('div');
      urlDiv.className = 'result-url';
      urlDiv.textContent = url;
      item.appendChild(urlDiv);

      resultsList.appendChild(item);
    });
  }

  // Single Mode Update + Live Embedded Preview
  let previewDebounce = null;
  function updateSingleMode(immediateIframe) {
    const name = singleNameInput.value.trim();
    const note = singleNoteInput.value.trim();
    const opts = buildItemOptions(name, note);
    const url = codec.buildCardUrl(getActiveBaseUrl(), opts);
    const localPreviewUrl = codec.buildCardUrl(detectDefaultBaseUrl(), opts);

    singleUrlPreview.textContent = url;
    singleOpenPreviewLink.href = localPreviewUrl;

    const refreshIframe = function () {
      if (state.mode === 'single') {
        phonePreviewIframe.src = localPreviewUrl;
      }
    };

    if (immediateIframe) {
      if (previewDebounce) clearTimeout(previewDebounce);
      refreshIframe();
    } else {
      if (previewDebounce) clearTimeout(previewDebounce);
      previewDebounce = setTimeout(refreshIframe, 380);
    }
  }

  // Mode Switching
  function setMode(mode) {
    state.mode = mode;
    const isBatch = mode === 'batch';
    tabBatch.classList.toggle('is-active', isBatch);
    tabSingle.classList.toggle('is-active', !isBatch);
    tabBatch.setAttribute('aria-selected', String(isBatch));
    tabSingle.setAttribute('aria-selected', String(!isBatch));
    paneBatch.hidden = !isBatch;
    paneSingle.hidden = isBatch;
    if (!isBatch) {
      updateSingleMode(true);
    }
  }

  tabBatch.addEventListener('click', function () { setMode('batch'); });
  tabSingle.addEventListener('click', function () { setMode('single'); });

  // Bind Global Inputs
  senderZhInput.value = state.senderZh;
  senderEnInput.value = state.senderEn;
  baseUrlInput.value = state.baseUrl;

  function onGlobalChange() {
    state.senderZh = senderZhInput.value;
    state.senderEn = senderEnInput.value;
    state.baseUrl = getActiveBaseUrl();
    savePrefs();
    renderBatchResults();
    updateSingleMode(false);
  }

  senderZhInput.addEventListener('input', onGlobalChange);
  senderEnInput.addEventListener('input', onGlobalChange);
  baseUrlInput.addEventListener('input', onGlobalChange);

  // Batch Controls
  batchTextarea.addEventListener('input', renderBatchResults);

  loadDemoBtn.addEventListener('click', function () {
    batchTextarea.value = [
      '王总 / Mr. Wang | 感谢今年在 FPSO 项目上的信任与大力支持，2027 继续携手共赢！',
      '李经理 | 祝新岁乘风破浪、业务长虹',
      '张工',
      'David Tan | Thank you for your strong partnership in 2026. Wishing you a prosperous 2027!'
    ].join('\n');
    renderBatchResults();
    showToast('已载入 4 位示例朋友名单');
  });

  clearBatchBtn.addEventListener('click', function () {
    batchTextarea.value = '';
    state.copiedSet.clear();
    renderBatchResults();
  });

  copyAllBtn.addEventListener('click', async function () {
    const entries = parseBatchLines(batchTextarea.value);
    if (entries.length === 0) return;
    const baseUrl = getActiveBaseUrl();
    const lines = entries.map(function (entry) {
      const opts = buildItemOptions(entry.name, entry.note);
      const url = codec.buildCardUrl(baseUrl, opts);
      return `${entry.name}：\n${url}`;
    });
    if (await copyToClipboard(lines.join('\n\n'))) {
      showToast(`已复制全部 ${entries.length} 条专属链接清单`);
    }
  });

  // Single Controls
  singleNameInput.addEventListener('input', function () { updateSingleMode(false); });
  singleNoteInput.addEventListener('input', function () { updateSingleMode(false); });
  refreshPreviewBtn.addEventListener('click', function () { updateSingleMode(true); });

  singleCopyWechatBtn.addEventListener('click', async function () {
    const opts = buildItemOptions(singleNameInput.value.trim(), singleNoteInput.value.trim());
    const url = codec.buildCardUrl(getActiveBaseUrl(), opts);
    if (await copyToClipboard(codec.buildWeChatMessage(opts, url))) {
      showToast('已复制微信拜年话术与专属链接');
    }
  });

  singleCopyUrlBtn.addEventListener('click', async function () {
    const opts = buildItemOptions(singleNameInput.value.trim(), singleNoteInput.value.trim());
    const url = codec.buildCardUrl(getActiveBaseUrl(), opts);
    if (await copyToClipboard(url)) {
      showToast('已复制专属贺卡链接');
    }
  });

  // Boot
  renderTemplates();
  renderBatchResults();
  updateSingleMode(false);
})();
