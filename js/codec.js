/* ==========================================================================
   GASPACK ENERGY 2027 — Codec, Templates & Maritime Fortune Data
   Zero-backend UTF-8 URL-safe payload encoding (?d=...) + plaintext fallback
   ========================================================================== */

(function (global) {
  'use strict';

  const DEFAULT_SENDER_ZH = '秦统彪 (Tony)';
  const DEFAULT_SENDER_EN = 'Tony';

  const TEMPLATES = {
    offshore: {
      id: 'offshore',
      shortCode: 'o',
      labelZh: '海工能源伙伴版',
      labelEn: 'Offshore & Energy Partner',
      desc: '融入深海同行、聚能致远的海工能源意象，适合行业客户与合作伙伴',
      headlineZh: '深海同舟 · 聚能致远',
      headlineEn: 'NAVIGATING THE DEEP · POWERING 2027',
      bodyZh:
        '岁序更替，华章日新。回望 2026，衷心感谢您一路以来的信任与并肩同行。步入 2027，愿我们继续深耕深蓝、聚能启航，在每一段远航中稳健前行、共创佳绩。谨祝您元旦快乐，事业长虹，阖家安康！',
      bodyEn:
        'As a new year dawns, we sincerely thank you for your trust and partnership throughout 2026. May 2027 bring steady horizons, shared breakthroughs across offshore and clean energy endeavors, and lasting prosperity for you and your family.'
    },
    business: {
      id: 'business',
      shortCode: 'b',
      labelZh: '通用商务伙伴版',
      labelEn: 'Executive Business',
      desc: '雅致大气、不限行业，适合跨行业客户、贵宾与商业伙伴',
      headlineZh: '岁启新程 · 恭贺新禧',
      headlineEn: 'NEW HORIZONS · SHARED PROSPERITY',
      bodyZh:
        '一元复始，万象更新。衷心感谢过去一年里的支持与厚爱，每一次携手都倍感珍贵。步入 2027，愿您宏图大展、顺遂常伴，期待新岁继续与您携手共进、共赴新篇。恭祝元旦快乐，万事胜意！',
      bodyEn:
        'Warmest wishes as we welcome 2027. Thank you for your valued support and collaboration over the past year. Wishing you continued success, fresh opportunities, and joyful milestones in the year ahead.'
    },
    friend: {
      id: 'friend',
      shortCode: 'f',
      labelZh: '挚友亲切版',
      labelEn: 'Close Friends & Peers',
      desc: '温暖走心、真挚亲切，适合老朋友、挚友与同行知己',
      headlineZh: '岁岁安澜 · 顺遂常伴',
      headlineEn: 'WARM WISHES FOR A BRIGHT 2027',
      bodyZh:
        '新年的钟声即将敲响，感谢时光让我们一路相伴。新的一年，愿你所求皆如愿，所行皆坦途，工作顺心、生活有光、平安喜乐。2027，愿我们继续奔赴热爱、常聚常欢，元旦快乐！',
      bodyEn:
        'Cheers to a bright new 2027! Grateful for your friendship and all the memorable moments we have shared. Wishing you good health, boundless joy, and exciting adventures in the year ahead.'
    }
  };

  const TEMPLATE_BY_SHORT = {
    o: 'offshore',
    b: 'business',
    f: 'friend'
  };

  const FORTUNES = [
    {
      no: '01',
      tier: '上上签 · PRIME',
      titleZh: '乘风破浪',
      titleEn: 'Smooth Sailing',
      verseZh: '长风破浪会有时，2027 愿您航程坦荡，所行皆顺。',
      verseEn: 'May fair winds and following seas carry every venture to new horizons.'
    },
    {
      no: '02',
      tier: '上吉签 · AUSPICIOUS',
      titleZh: '满载启航',
      titleEn: 'Full Ahead',
      verseZh: '千帆竞发正当时，愿新岁订单丰盈、硕果满舱。',
      verseEn: 'Full ahead into 2027 — wishing you abundant milestones and rewarding journeys.'
    },
    {
      no: '03',
      tier: '聚能签 · POWER',
      titleZh: '聚能成势',
      titleEn: 'Boundless Energy',
      verseZh: '厚积薄发，聚能致远，愿新的一年能量满格、大展宏图。',
      verseEn: 'Steady power and lasting momentum — may 2027 ignite bold breakthroughs.'
    },
    {
      no: '04',
      tier: '明灯签 · CLARITY',
      titleZh: '灯塔长明',
      titleEn: 'Guided by Light',
      verseZh: '山海虽远，心光常明，愿您步履从容、所遇皆贵人。',
      verseEn: 'Clear bearings through every tide — wishing you clarity, wisdom, and steadfast allies.'
    },
    {
      no: '05',
      tier: '宏图签 · HORIZON',
      titleZh: '深蓝致远',
      titleEn: 'Beyond the Horizon',
      verseZh: '心怀深蓝，志在千里，2027 携手共拓更广阔的新疆界。',
      verseEn: 'Charting deeper waters together — may the new year expand every horizon.'
    },
    {
      no: '06',
      tier: '安澜签 · HARMONY',
      titleZh: '四海安澜',
      titleEn: 'Calm Seas Ahead',
      verseZh: '岁岁安澜，家业常青，愿您事业稳健、阖家安康。',
      verseEn: 'Peace on every crossing — wishing lasting harmony for your work and family.'
    },
    {
      no: '07',
      tier: '腾跃签 · MOMENTUM',
      titleZh: '破浪跃升',
      titleEn: 'Rising Tide',
      verseZh: '顺势而为，乘潮跃升，愿新岁机遇纷至、步步高升。',
      verseEn: 'Rising with the tide — may fresh opportunities elevate every endeavor in 2027.'
    },
    {
      no: '08',
      tier: '同行签 · ALLIANCE',
      titleZh: '同舟共济',
      titleEn: 'Trusted Voyage',
      verseZh: '山海同行，信任如磐，愿与您在新岁续写共赢佳话。',
      verseEn: 'Stronger together across oceans — here is to enduring trust and shared success.'
    },
    {
      no: '09',
      tier: '丰收签 · HARVEST',
      titleZh: '瑞气盈门',
      titleEn: 'Golden Harvest',
      verseZh: '耕耘不负，时光有信，愿 2027 每一份付出皆有回响。',
      verseEn: 'Every effort rewarded — wishing you a year of golden returns and joy.'
    },
    {
      no: '10',
      tier: '启新签 · NEW DAWN',
      titleZh: '万象更新',
      titleEn: 'Luminous Dawn',
      verseZh: '一元复始，旭日东升，愿新年的第一缕光照亮全新篇章。',
      verseEn: 'A luminous new dawn — may 2027 open with vitality, warmth, and brilliance.'
    }
  ];

  // UTF-8 safe URL-friendly Base64
  function encodeBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeBase64Url(token) {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function cleanText(val, maxLen) {
    if (typeof val !== 'string') return '';
    return val.trim().slice(0, maxLen || 240);
  }

  /**
   * Smart bilingual name split:
   * - "王总 / Mr. Wang" -> { zh: "王总", en: "Mr. Wang", displayCover: "王总", hasSeparateEn: true }
   * - "王总"           -> { zh: "王总", en: "王总", displayCover: "王总", hasSeparateEn: false }
   * - "David Chen"     -> { zh: "David Chen", en: "David Chen", displayCover: "David Chen", hasSeparateEn: false }
   */
  function parseRecipientName(rawName) {
    const cleaned = cleanText(rawName, 80);
    if (!cleaned) {
      return {
        raw: '',
        zh: '亲爱的朋友',
        en: 'Dear Friend',
        coverZh: '亲爱的朋友',
        coverEn: 'Dear Friend',
        isGeneric: true
      };
    }

    const parts = cleaned.split(/\s*[/／]\s*/).filter(Boolean);
    if (parts.length >= 2) {
      const zhPart = parts[0];
      const enPart = parts.slice(1).join(' / ');
      return {
        raw: cleaned,
        zh: zhPart,
        en: enPart,
        coverZh: zhPart,
        coverEn: enPart,
        isGeneric: false
      };
    }

    const hasCjk = /[\u4e00-\u9fff]/.test(cleaned);
    return {
      raw: cleaned,
      zh: cleaned,
      en: cleaned,
      coverZh: cleaned,
      coverEn: hasCjk ? '' : cleaned,
      isGeneric: false
    };
  }

  function resolveTemplate(key) {
    if (!key) return TEMPLATES.offshore;
    const normalized = String(key).toLowerCase().trim();
    if (TEMPLATES[normalized]) return TEMPLATES[normalized];
    if (TEMPLATE_BY_SHORT[normalized]) return TEMPLATES[TEMPLATE_BY_SHORT[normalized]];
    return TEMPLATES.offshore;
  }

  /**
   * Encode card payload into compact `?d=` token
   */
  function encodePayload(opts) {
    const payload = {};
    const name = cleanText(opts.name, 80);
    const note = cleanText(opts.note, 260);
    const tpl = resolveTemplate(opts.template);
    const senderZh = cleanText(opts.senderZh, 60);
    const senderEn = cleanText(opts.senderEn, 60);

    if (name) payload.n = name;
    if (note) payload.m = note;
    if (tpl.shortCode !== 'o') payload.t = tpl.shortCode;
    if (senderZh && senderZh !== DEFAULT_SENDER_ZH) payload.s = senderZh;
    if (senderEn && senderEn !== DEFAULT_SENDER_EN) payload.se = senderEn;

    if (Object.keys(payload).length === 0) return '';
    return encodeBase64Url(JSON.stringify(payload));
  }

  /**
   * Build full shareable URL from base URL + options
   */
  function buildCardUrl(baseUrl, opts) {
    const cleanBase = baseUrl.replace(/[#?].*$/, '');
    const token = encodePayload(opts);
    if (!token) return cleanBase;
    return cleanBase + '?d=' + token;
  }

  /**
   * Parse current URL search params — supports both encoded `?d=...` and plaintext `?to=...`
   */
  function parseCardFromSearch(searchStr) {
    const params = new URLSearchParams(searchStr || '');
    let name = '';
    let note = '';
    let tplKey = 'offshore';
    let senderZh = DEFAULT_SENDER_ZH;
    let senderEn = DEFAULT_SENDER_EN;

    const encoded = params.get('d');
    if (encoded) {
      try {
        const json = JSON.parse(decodeBase64Url(encoded));
        if (json && typeof json === 'object') {
          name = cleanText(json.n || '', 80);
          note = cleanText(json.m || '', 260);
          if (json.t) tplKey = json.t;
          if (json.s) senderZh = cleanText(json.s, 60);
          if (json.se) senderEn = cleanText(json.se, 60);
        }
      } catch (e) {
        // Fallback gracefully to plaintext or generic
      }
    }

    // Plaintext overrides / quick-edit compatibility (?to=王总&msg=...&tpl=...&from=...&fromEn=...)
    if (params.get('to')) name = cleanText(params.get('to'), 80);
    if (params.get('name')) name = cleanText(params.get('name'), 80);
    if (params.get('msg')) note = cleanText(params.get('msg'), 260);
    if (params.get('note')) note = cleanText(params.get('note'), 260);
    if (params.get('tpl')) tplKey = params.get('tpl');
    if (params.get('from')) senderZh = cleanText(params.get('from'), 60);
    if (params.get('fromEn')) senderEn = cleanText(params.get('fromEn'), 60);

    const recipient = parseRecipientName(name);
    const template = resolveTemplate(tplKey);

    return {
      recipient: recipient,
      note: note,
      template: template,
      senderZh: senderZh || DEFAULT_SENDER_ZH,
      senderEn: senderEn || DEFAULT_SENDER_EN
    };
  }

  /**
   * Format polite WeChat copy-paste greeting message + URL
   */
  function buildWeChatMessage(opts, url) {
    const rec = parseRecipientName(opts.name);
    const greeting = rec.isGeneric ? '您好' : rec.zh + '，您好';
    return `${greeting}！2027 元旦将至，为您准备了一份专属新年贺卡，轻点链接查收我的新年祝福：\n${url}`;
  }

  global.GaspackCardCodec = {
    DEFAULT_SENDER_ZH: DEFAULT_SENDER_ZH,
    DEFAULT_SENDER_EN: DEFAULT_SENDER_EN,
    TEMPLATES: TEMPLATES,
    FORTUNES: FORTUNES,
    encodePayload: encodePayload,
    buildCardUrl: buildCardUrl,
    parseCardFromSearch: parseCardFromSearch,
    parseRecipientName: parseRecipientName,
    resolveTemplate: resolveTemplate,
    buildWeChatMessage: buildWeChatMessage
  };
})(window);
