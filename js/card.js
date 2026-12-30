/* ==========================================================================
   GASPACK ENERGY 2027 — Greeting Card Controller
   Handles URL personalization, envelope unseal ritual, & 2027 fortune draw
   ========================================================================== */

(function () {
  'use strict';

  const codec = window.GaspackCardCodec;
  const data = codec.parseCardFromSearch(window.location.search);

  // Format Chinese & English salutations smartly without duplicating prefixes
  function formatZhSalutation(rec) {
    if (rec.isGeneric) return '致 亲爱的朋友：';
    const trimmed = rec.zh.trim();
    if (/^(致|敬爱的|尊敬的|亲爱的)/.test(trimmed)) {
      return /[：:]$/.test(trimmed) ? trimmed : trimmed + '：';
    }
    return '致 ' + trimmed + '：';
  }

  function formatEnSalutation(rec) {
    if (rec.isGeneric) return 'Dear Friend,';
    const trimmed = rec.en.trim();
    if (/^dear\b/i.test(trimmed)) {
      return /[,，]$/.test(trimmed) ? trimmed : trimmed + ',';
    }
    return 'Dear ' + trimmed + ',';
  }

  // Update dynamic document title for WeChat tab & forwarding
  function updatePageTitle() {
    if (!data.recipient.isGeneric) {
      document.title = `${data.recipient.zh}，${data.senderZh} 携 GASPACK ENERGY 祝您 2027 元旦快乐`;
    } else {
      document.title = `2027 元旦快乐 · ${data.senderZh} 携 GASPACK ENERGY 敬贺`;
    }
  }

  // Populate DOM content safely using textContent (XSS-safe)
  function hydrateCard() {
    const rec = data.recipient;
    const tpl = data.template;

    // Cover Envelope
    document.getElementById('coverRecipientZh').textContent = rec.coverZh;
    document.getElementById('coverRecipientEn').textContent = rec.coverEn;

    // Hero Headline
    document.getElementById('headlineZh').textContent = tpl.headlineZh;
    document.getElementById('headlineEn').textContent = tpl.headlineEn;

    // Salutation & Bilingual Blessing
    document.getElementById('salutationZh').textContent = formatZhSalutation(rec);
    document.getElementById('salutationEn').textContent = formatEnSalutation(rec);
    document.getElementById('blessingZh').textContent = tpl.bodyZh;
    document.getElementById('blessingEn').textContent = tpl.bodyEn;

    // Optional Custom Personal Note
    const noteBox = document.getElementById('personalNoteBox');
    const noteText = document.getElementById('personalNoteText');
    if (data.note) {
      noteText.textContent = data.note;
      noteBox.hidden = false;
    } else {
      noteBox.hidden = true;
    }

    // Joint Signature
    document.getElementById('signatureZh').textContent = `${data.senderZh} 携 GASPACK ENERGY 敬贺`;
    document.getElementById('signatureEn').textContent = `Warm Wishes from ${data.senderEn} & GASPACK ENERGY`;
  }

  // Initialize Canvas FX
  const canvasEl = document.getElementById('fxCanvas');
  const fx = new window.NewYearCanvasFX(canvasEl);

  // Envelope Unseal Flow
  let opened = false;
  function openEnvelope() {
    if (opened) return;
    opened = true;

    document.body.classList.add('is-opening');
    fx.triggerGrandOpening();

    setTimeout(function () {
      document.body.classList.remove('is-opening');
      document.body.classList.add('is-opened');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 560);
  }

  document.getElementById('openCardBtn').addEventListener('click', openEnvelope);
  document.getElementById('openCtaBtn').addEventListener('click', openEnvelope);

  // 2027 Fortune Draw Easter Egg
  const fortunes = codec.FORTUNES;
  let lastFortuneIdx = -1;
  let isDrawing = false;

  const fortuneSection = document.getElementById('fortuneSection');
  const fortuneIntro = document.getElementById('fortuneIntro');
  const fortuneResult = document.getElementById('fortuneResult');
  const drawBtn = document.getElementById('drawFortuneBtn');
  const redrawBtn = document.getElementById('redrawFortuneBtn');

  function pickFortuneIndex() {
    let idx = Math.floor(Math.random() * fortunes.length);
    if (fortunes.length > 1 && idx === lastFortuneIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (fortunes.length - 1))) % fortunes.length;
    }
    lastFortuneIdx = idx;
    return idx;
  }

  function runFortuneDraw(triggerEl) {
    if (isDrawing) return;
    isDrawing = true;
    fortuneSection.classList.add('is-drawing');

    // Burst sparks from button center
    if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      fx.triggerFortuneSpark(rect.left + rect.width / 2, rect.top + rect.height / 2);
    } else {
      fx.triggerFortuneSpark();
    }

    setTimeout(function () {
      const slip = fortunes[pickFortuneIndex()];
      document.getElementById('fortuneBadge').textContent = `NO. ${slip.no} · ${slip.tier}`;
      document.getElementById('fortuneTitleZh').textContent = slip.titleZh;
      document.getElementById('fortuneTitleEn').textContent = slip.titleEn;
      document.getElementById('fortuneVerseZh').textContent = slip.verseZh;
      document.getElementById('fortuneVerseEn').textContent = slip.verseEn;

      fortuneIntro.hidden = true;
      fortuneResult.hidden = false;
      // Re-trigger entry animation cleanly
      fortuneResult.style.animation = 'none';
      void fortuneResult.offsetWidth;
      fortuneResult.style.animation = '';

      fortuneSection.classList.remove('is-drawing');
      isDrawing = false;
    }, 420);
  }

  drawBtn.addEventListener('click', function () {
    runFortuneDraw(drawBtn);
  });

  redrawBtn.addEventListener('click', function () {
    runFortuneDraw(redrawBtn);
  });

  // Boot
  updatePageTitle();
  hydrateCard();
})();
