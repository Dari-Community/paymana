/* پیمانه — Laal Community
   تبدیل واحدهای محلی افغانستان. بدون سرور و بدون کتابخانه؛ اطلاعات فقط در همین مرورگر می‌ماند. */
(() => {
  'use strict';

  const STORE_KEY = 'dari-paymana:v1';
  const APP_VERSION = '1.0.0';
  // داخل اپ اندروید (Capacitor) فایل‌ها از خود گوشی باز می‌شود؛ نصب وب، service worker و راهنمای iOS لازم نیست.
  const Cap = window.Capacitor;
  const isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
  const plugin = name => (isNative && Cap.Plugins && Cap.Plugins[name]) || null;

  // ---------- واحدها ---------- (units.js)
  const { CATS, PRESETS, toNum } = window.PaymanaUnits;

  const DEFAULT_SEL = {
    weight: { value: '1', unit: 'seer' },
    area: { value: '1', unit: 'jerib' },
    length: { value: '1', unit: 'gaz' }
  };

  // ---------- متن‌ها ----------
  const I18N = {
    fa: {
      noticeTitle: 'توجه: اندازهٔ واحدهای محلی در هر ولایت فرق دارد',
      noticeBody: 'همهٔ واحدهای سنتی این صفحه (سیر، من، خروار، چارک، پاو، خورد، مثقال، توله، نخود، جریب، بسوه، بسواسه، گز و گره) بر پایهٔ اندازه‌های کابل است و در ولایت‌های دیگر یکسان نیست. این‌ها واحدهای محلی‌اند و ممکن است فرق کنند؛ لعل کامیونیتی مسئولیت اشتباه در اندازه‌ها را به عهده نمی‌گیرد.',
      install: 'دانلود',
      installTitle: 'نصب پیمانه روی صفحهٔ اصلی',
      installOffline: 'بعد از نصب، پیمانه بدون انترنت هم کار می‌کند.',
      installed: 'پیمانه نصب شد',
      close: 'بستن',
      profileHint: 'راه دوم (بدون منوی اشتراک‌گذاری): یک پروفایل کوچک دانلود کنید، بعد در Settings روی «Profile Downloaded» بزنید و Install کنید. آیکن پیمانه خودش به صفحهٔ اصلی اضافه می‌شود. این پروفایل فقط یک میان‌بر می‌سازد و هیچ تنظیمی را تغییر نمی‌دهد.',
      profileBtn: 'نصب با پروفایل',
      bannerText: 'پیمانه را روی صفحهٔ اصلی نصب کنید؛ بدون انترنت هم کار می‌کند.',
      bannerBtn: 'نصب',
      later: 'بعداً',
      shareHere: 'دکمهٔ اشتراک‌گذاری اینجاست',
      stepsIOS: ['در سفاری، دکمهٔ «اشتراک‌گذاری» (مربع با تیر رو به بالا) را بزنید.', 'گزینهٔ «Add to Home Screen» را انتخاب کنید.', 'در بالا «Add» را بزنید.'],
      stepsIOSOther: ['این صفحه را در سفاری باز کنید؛ در آیفون فقط سفاری می‌تواند برنامه را نصب کند.', 'دکمهٔ «اشتراک‌گذاری» را بزنید و «Add to Home Screen» را انتخاب کنید.'],
      stepsOther: ['منوی مرورگر (⋮) را باز کنید.', 'گزینهٔ «Install app» یا «Add to Home screen» را انتخاب کنید.'],
      title: 'پیمانه',
      pageTitle: 'پیمانه — تبدیل واحدهای محلی افغانستان',
      desc: 'تبدیل واحدهای محلی افغانستان (سیر، من، خروار، جریب، بسوه، گز) به کیلوگرام، متر و هکتار؛ فارسی و پشتو.',
      lead: 'واحدهای قدیمی افغانستان، مثل سیر، جریب و خروار را به واحدهای امروزی تبدیل کنید.',
      langAria: 'زبان',
      catWeight: 'وزن', catArea: 'زمین', catLength: 'طول',
      valueLabel: 'مقدار',
      fromLabel: 'از واحد',
      tapHint: 'روی هر سطر بزنید تا همان واحد، واحد اصلی شود.',
      grpModern: 'واحدهای امروزی',
      grpTrad: 'واحدهای سنتی (اندازهٔ کابل)',
      empty: 'یک مقدار بنویسید تا معادل‌ها نمایش داده شود.',
      copy: 'کاپی نتیجه',
      copied: 'کاپی شد',
      share: 'اشتراک‌گذاری',
      presetLabel: 'اندازه‌های ولایت',
      presetCustom: 'اندازهٔ دلخواه',
      presetSrc: 'منبع: ',
      presetNote: 'فقط واحدهایی که منبع معتبر دارند تغییر می‌کنند؛ بقیه همان اندازهٔ کابل است.',
      p_kabul: 'کابل', p_balkh: 'بلخ (مزار شریف)', p_herat: 'هرات', p_kandahar: 'قندهار',
      p_nangarhar: 'ننگرهار (جلال‌آباد)', p_badakhshan: 'بدخشان', p_bamyan: 'بامیان',
      privacy: 'حریم خصوصی',
      version: 'نسخهٔ ',
      copyFooter: 'پیمانه — لعل کامیونیتی',
      setTitle: 'ارزش واحدها (قابل تغییر)',
      setHint: 'اندازهٔ سیر، من و جریب در هر ولایت کمی فرق می‌کند. اگر در منطقهٔ شما فرق دارد، عدد را اینجا تغییر دهید؛ فقط در همین دستگاه ذخیره می‌شود.',
      resetValues: 'بازگرداندن به مقدار پیش‌فرض',
      notesTitle: 'نکته‌ها و منابع',
      notes: [
        'مقدارهای پیش‌فرض بر پایهٔ واحدهای کابل است و در ولایت‌های دیگر ممکن است فرق کند؛ مثلاً سیر مزار از سیر کابل بزرگ‌تر است.',
        'من حدود ۴٫۵ کیلوگرام در نظر گرفته شده و در بعضی مناطق فرق دارد.',
        'یک جریب افغانی ۲۰۰۰ متر مربع است. جریب ایران ۱۰٬۰۰۰ متر مربع است و با آن یکی نیست.',
        'برای معامله‌های مهم (زمین، طلا) دربارهٔ اندازه با طرف مقابل توافق کنید یا از اندازه‌گیری رسمی استفاده کنید.',
        'اطلاعات شما فقط در همین دستگاه می‌ماند و به جایی فرستاده نمی‌شود.',
        'منابع: بخش واحدهای پژواک و صفحهٔ «واحدهای اندازه‌گیری افغانستان» در ویکی‌پیدیا.'
      ],
      footer: 'ساخته‌شده توسط لعل کامیونیتی',
      u_g: 'گرام', u_kg: 'کیلوگرام', u_ton: 'تن',
      u_nakhud: 'نخود', u_misqal: 'مثقال', u_tola: 'توله', u_khurd: 'خورد', u_pao: 'پاو',
      u_charak: 'چارک', u_man: 'من', u_seer: 'سیر', u_kharwar: 'خروار',
      u_m2: 'متر مربع', u_ha: 'هکتار', u_acre: 'ایکر', u_biswasa: 'بسواسه', u_biswa: 'بسوه', u_jerib: 'جریب',
      u_cm: 'سانتی‌متر', u_m: 'متر', u_km: 'کیلومتر', u_inch: 'انچ', u_foot: 'فوت',
      u_girah: 'گره', u_gazMimar: 'گز معمار', u_gaz: 'گز (کابلی)'
    },

    ps: {
      noticeTitle: 'پام وکړئ: د محلي واحدونو اندازه په هر ولایت کې توپیر لري',
      noticeBody: 'په دې پاڼه کې ټول دودیز واحدونه (سیر، من، خروار، چارک، پاو، خورد، مثقال، توله، نخود، جریب، بسوه، بسواسه، ګز او ګره) د کابل د اندازو پر بنسټ دي او په نورو ولایتونو کې یو شان نه دي. دا محلي واحدونه دي او ښايي توپیر ولري؛ لعل کمیونټي د اندازو د تېروتنې مسؤلیت نه مني.',
      install: 'ډاونلوډ',
      installTitle: 'پیمانه په کور پاڼه (Home Screen) کې نصب کړئ',
      installOffline: 'له نصب وروسته، پیمانه پرته له انټرنېټه هم کار کوي.',
      installed: 'پیمانه نصب شوه',
      close: 'بندول',
      profileHint: 'دویمه لاره (پرته له Share مینو): یو کوچنی پروفایل ډاونلوډ کړئ، بیا په Settings کې «Profile Downloaded» کېکاږئ او Install یې کړئ. د پیمانه آیکن پخپله کور پاڼې ته ورزیاتېږي. دا پروفایل یوازې یو شارټ‌کټ جوړوي او هیڅ تنظیم نه بدلوي.',
      profileBtn: 'د پروفایل له لارې نصب',
      bannerText: 'پیمانه په کور پاڼه کې نصب کړئ؛ پرته له انټرنېټه هم کار کوي.',
      bannerBtn: 'نصب',
      later: 'وروسته',
      shareHere: 'د Share تڼۍ دلته ده',
      stepsIOS: ['په سفاري کې د «Share» تڼۍ (مربع د پورته غشي سره) کېکاږئ.', '«Add to Home Screen» وټاکئ.', 'په سر کې «Add» کېکاږئ.'],
      stepsIOSOther: ['دا پاڼه په سفاري کې پرانیزئ؛ په آیفون کې یوازې سفاري کولی شي نصب یې کړي.', 'د «Share» تڼۍ کېکاږئ او «Add to Home Screen» وټاکئ.'],
      stepsOther: ['د براوزر مینو (⋮) پرانیزئ.', '«Install app» یا «Add to Home screen» وټاکئ.'],
      title: 'پیمانه',
      pageTitle: 'پیمانه — د افغانستان د محلي واحدونو اړول',
      desc: 'د افغانستان د محلي واحدونو (سیر، من، خروار، جریب، بسوه، ګز) کیلوګرام، متر او هکتار ته اړول؛ دري او پښتو.',
      lead: 'د افغانستان زاړه واحدونه، لکه سیر، جریب او خروار، نننیو واحدونو ته واړوئ.',
      langAria: 'ژبه',
      catWeight: 'وزن', catArea: 'ځمکه', catLength: 'اوږدوالی',
      valueLabel: 'اندازه',
      fromLabel: 'له واحد څخه',
      tapHint: 'پر هر قطار کېکاږئ چې هماغه واحد اصلي واحد شي.',
      grpModern: 'نننی واحدونه',
      grpTrad: 'دودیز واحدونه (د کابل اندازه)',
      empty: 'یوه اندازه ولیکئ چې معادلونه وښودل شي.',
      copy: 'پایله کاپي کړئ',
      copied: 'کاپي شو',
      share: 'شریکول',
      presetLabel: 'د ولایت اندازې',
      presetCustom: 'خپله اندازه',
      presetSrc: 'سرچینه: ',
      presetNote: 'یوازې هغه واحدونه بدلېږي چې معتبره سرچینه لري؛ نور د کابل اندازه ده.',
      p_kabul: 'کابل', p_balkh: 'بلخ (مزار شریف)', p_herat: 'هرات', p_kandahar: 'کندهار',
      p_nangarhar: 'ننګرهار (جلال‌آباد)', p_badakhshan: 'بدخشان', p_bamyan: 'بامیان',
      privacy: 'محرمیت',
      version: 'نسخه ',
      copyFooter: 'پیمانه — د لعل کمیونټي',
      setTitle: 'د واحدونو ارزښت (د بدلولو وړ)',
      setHint: 'د سیر، من او جریب اندازه په هر ولایت کې یو څه توپیر لري. که ستاسو په سیمه کې توپیر لري، شمېره دلته بدله کړئ؛ یوازې په همدې وسیله کې ساتل کېږي.',
      resetValues: 'بیرته اصلي ارزښت ته',
      notesTitle: 'یادونې او سرچینې',
      notes: [
        'اصلي ارزښتونه د کابل د واحدونو پر بنسټ دي او په نورو ولایتونو کې ښايي توپیر ولري؛ د بېلګې په توګه د مزار سیر له کابلي سیر څخه لوی دی.',
        'من شاوخوا ۴٫۵ کیلوګرامه ګڼل شوی او په ځینو سیمو کې توپیر لري.',
        'د افغانستان یو جریب ۲۰۰۰ مربع متره دی. د ایران جریب ۱۰٬۰۰۰ مربع متره دی او له دې سره یو شان نه دی.',
        'په مهمو معاملو (ځمکه، سره زر) کې د اندازې په اړه له بله اړخ سره توافق وکړئ یا رسمي اندازه‌ګیري وکاروئ.',
        'ستاسو معلومات یوازې په همدې وسیله کې پاتې کېږي او هیڅ ځای ته نه لېږل کېږي.',
        'سرچینې: د پژواک د واحدونو برخه او په ویکيپېډيا کې د «د افغانستان د اندازه‌ګیرۍ واحدونه» پاڼه.'
      ],
      footer: 'د لعل کمیونټي له خوا جوړ شوی',
      u_g: 'ګرام', u_kg: 'کیلوګرام', u_ton: 'ټن',
      u_nakhud: 'نخود', u_misqal: 'مثقال', u_tola: 'توله', u_khurd: 'خورد', u_pao: 'پاو',
      u_charak: 'چارک', u_man: 'من', u_seer: 'سیر', u_kharwar: 'خروار',
      u_m2: 'مربع متر', u_ha: 'هکتار', u_acre: 'ایکر', u_biswasa: 'بسواسه', u_biswa: 'بسوه', u_jerib: 'جریب',
      u_cm: 'سانتي‌متر', u_m: 'متر', u_km: 'کیلومتر', u_inch: 'انچ', u_foot: 'فوټ',
      u_girah: 'ګره', u_gazMimar: 'د معمار ګز', u_gaz: 'ګز (کابلي)'
    }
  };

  // ---------- حالت ----------
  const state = {
    lang: 'fa',
    cat: 'weight',
    sel: JSON.parse(JSON.stringify(DEFAULT_SEL)),
    over: { weight: {}, area: {}, length: {} },   // مقدارهای تغییرداده‌شدهٔ کاربر
    preset: 'kabul'                               // ولایت انتخاب‌شده، یا custom
  };
  let lastCopy = '';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const t = key => {
    const v = (I18N[state.lang] || I18N.fa)[key];
    return typeof v === 'string' ? v : (typeof I18N.fa[key] === 'string' ? I18N.fa[key] : key);
  };
  const uName = id => t('u_' + id);

  // ---------- اعداد ----------
  const fmtCache = {};
  function nf() {
    if (!fmtCache[state.lang]) {
      const opts = { maximumSignificantDigits: 7 };
      try {
        fmtCache[state.lang] = new Intl.NumberFormat(state.lang === 'ps' ? 'ps-AF' : 'fa-AF', opts);
      } catch (e) {
        fmtCache[state.lang] = new Intl.NumberFormat('fa', opts);
      }
    }
    return fmtCache[state.lang];
  }
  const num = n => nf().format(n);

  // برای نوشتن در کادر ورودی: ارقام معمولی، بدون جداکننده
  const plain = new Intl.NumberFormat('en-US', { useGrouping: false, maximumSignificantDigits: 7 });

  // ---------- ضریب‌ها ----------
  const unitList = () => CATS[state.cat].units;

  const factor = (cat, id) => window.PaymanaUnits.factor(cat, id, state.over[cat]);

  // ---------- نمایش ----------
  function renderSelect() {
    const sel = $('#unit');
    sel.textContent = '';
    unitList().forEach(([id]) => {
      const o = document.createElement('option');
      o.value = id;
      o.textContent = uName(id);
      sel.append(o);
    });
    sel.value = state.sel[state.cat].unit;
  }

  function groupBlock(title, rows) {
    const frag = document.createDocumentFragment();
    const h = document.createElement('h2');
    h.className = 'group-title';
    h.textContent = title;
    const ul = document.createElement('ul');
    ul.className = 'list';
    rows.forEach(r => ul.append(r));
    frag.append(h, ul);
    return frag;
  }

  function renderResults() {
    const cat = state.cat;
    const s = state.sel[cat];
    const box = $('#results');
    box.textContent = '';

    const v = toNum(s.value);
    if (!v) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = t('empty');
      box.append(p);
      lastCopy = '';
      $('#copy').disabled = true;
      $('#share').disabled = true;
      return;
    }
    $('#copy').disabled = false;
    $('#share').disabled = false;

    const base = v * factor(cat, s.unit);
    const baseName = uName(CATS[cat].base);
    const modern = [];
    const trad = [];
    const lines = [num(v) + ' ' + uName(s.unit) + ' =', ''];

    CATS[cat].units.forEach(([id, , kind]) => {
      const f = factor(cat, id);
      const val = base / f;
      lines.push(num(val) + ' ' + uName(id));

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'row';
      btn.dataset.unit = id;
      if (id === s.unit) btn.setAttribute('aria-current', 'true');

      const left = document.createElement('span');
      const name = document.createElement('span');
      name.className = 'row-name';
      name.textContent = uName(id);
      left.append(name);
      if (kind === 't') {
        const cap = document.createElement('span');
        cap.className = 'row-cap';
        cap.textContent = num(1) + ' ' + uName(id) + ' = ' + num(f) + ' ' + baseName;
        left.append(cap);
      }

      const right = document.createElement('span');
      right.className = 'row-val';
      right.textContent = num(val);

      btn.append(left, right);
      li.append(btn);
      (kind === 'm' ? modern : trad).push(li);
    });

    box.append(groupBlock(t('grpModern'), modern), groupBlock(t('grpTrad'), trad));
    lastCopy = lines.concat(['', t('copyFooter')]).join('\n');
  }

  function renderEdit() {
    const cat = state.cat;
    const list = $('#edit-list');
    list.textContent = '';
    CATS[cat].units.filter(u => u[2] === 't').forEach(([id, def]) => {
      const row = document.createElement('label');
      row.className = 'edit-row';

      const name = document.createElement('span');
      name.textContent = num(1) + ' ' + uName(id) + ' =';

      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.dataset.unit = id;
      input.value = state.over[cat][id] != null ? state.over[cat][id] : String(def);
      input.setAttribute('aria-label', uName(id));

      const base = document.createElement('span');
      base.textContent = uName(CATS[cat].base);

      row.append(name, input, base);
      list.append(row);
    });
  }

  // ---------- ولایت‌ها ----------
  function renderPresets() {
    const sel = $('#preset');
    sel.textContent = '';
    const ids = Object.keys(PRESETS).concat(state.preset === 'custom' ? ['custom'] : []);
    ids.forEach(id => {
      const o = document.createElement('option');
      o.value = id;
      o.textContent = id === 'custom' ? t('presetCustom') : t('p_' + id);
      sel.append(o);
    });
    sel.value = state.preset;
    const src = $('#preset-src');
    const p = PRESETS[state.preset];
    src.hidden = !p;
    if (p) src.textContent = t('presetNote') + ' ' + t('presetSrc') + p.src;
  }

  function applyPreset(id) {
    const p = PRESETS[id];
    if (!p) return;
    state.preset = id;
    Object.keys(CATS).forEach(c => {
      const vals = (p.values && p.values[c]) || {};
      state.over[c] = {};
      Object.keys(vals).forEach(u => { state.over[c][u] = String(vals[u]); });
    });
    renderPresets();
    renderEdit();
    renderResults();
  }

  // ---------- زبان ----------
  function applyLang() {
    document.documentElement.lang = state.lang === 'ps' ? 'ps' : 'fa-AF';
    document.documentElement.dir = 'rtl';
    document.title = t('pageTitle');
    const meta = $('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('desc'));

    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
    $('.lang').setAttribute('aria-label', t('langAria'));

    const list = $('#notes-list');
    list.textContent = '';
    I18N[state.lang].notes.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.append(li);
    });

    renderSelect();
    renderPresets();
    renderEdit();
    renderResults();
    const ver = $('#app-version');
    if (ver) ver.textContent = t('version') + APP_VERSION.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  }

  function setCat(cat, focus) {
    state.cat = cat;
    $$('[role="tab"]').forEach(b => {
      const on = b.dataset.cat === cat;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $('#value').value = state.sel[cat].value;
    renderSelect();
    renderEdit();
    renderResults();
  }

  // ---------- ذخیره ----------
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: state.lang, cat: state.cat, sel: state.sel, over: state.over, preset: state.preset
      }));
    } catch (e) { /* ذخیره‌سازی در دسترس نیست؛ مشکلی نیست */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.lang === 'fa' || d.lang === 'ps') state.lang = d.lang;
      if (CATS[d.cat]) state.cat = d.cat;
      if (d.preset === 'custom' || PRESETS[d.preset]) state.preset = d.preset;
      Object.keys(CATS).forEach(c => {
        const s = d.sel && d.sel[c];
        if (s && CATS[c].units.some(u => u[0] === s.unit)) {
          state.sel[c] = { value: String(s.value).slice(0, 24), unit: s.unit };
        }
        const o = d.over && d.over[c];
        if (o && typeof o === 'object') {
          CATS[c].units.filter(u => u[2] === 't').forEach(([id]) => {
            if (o[id] != null) state.over[c][id] = String(o[id]).slice(0, 24);
          });
        }
      });
    } catch (e) { /* داده‌های خراب نادیده گرفته می‌شود */ }
  }

  // ---------- کاپی ----------
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 1800);
  }

  async function copy() {
    if (!lastCopy) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(lastCopy);
      } else {
        const ta = document.createElement('textarea');
        ta.value = lastCopy;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast(t('copied'));
    } catch (e) { /* کاپی ممکن نشد */ }
  }

  // ---------- اشتراک‌گذاری ----------
  const canShare = () => !!plugin('Share') || typeof navigator.share === 'function';
  async function share() {
    if (!lastCopy) return;
    const sh = plugin('Share');
    try {
      if (sh) await sh.share({ title: t('pageTitle'), text: lastCopy, dialogTitle: t('share') });
      else await navigator.share({ title: t('pageTitle'), text: lastCopy });
    } catch (e) { /* کاربر لغو کرد */ }
  }

  // ---------- اپ اندروید ----------
  function initNative() {
    document.documentElement.classList.add('native');
    const sb = plugin('StatusBar');
    if (sb) {
      sb.setBackgroundColor({ color: '#0F2557' }).catch(() => {});
      sb.setStyle({ style: 'DARK' }).catch(() => {});   // آیکن‌های روشن روی سرصفحهٔ لاجوردی
    }
    const app = plugin('App');
    if (app) {
      // دکمهٔ برگشت: اول پنجرهٔ باز یا بخش باز تنظیمات را ببند، بعد از اپ خارج شو.
      app.addListener('backButton', () => {
        const open = $('details[open]');
        if (open) { open.open = false; return; }
        app.exitApp();
      });
    }
    const splash = plugin('SplashScreen');
    if (splash) requestAnimationFrame(() => splash.hide().catch(() => {}));
  }

  // ---------- نصب (PWA) ----------
  // Android/Chrome/Edge/Samsung: one tap opens the system install prompt.
  // iPhone/iPad: Apple gives websites no install API, so we guide the user to Share → Add to Home Screen,
  // with an arrow pointing at Safari's Share button.
  const BANNER_KEY = 'dari-paymana:banner';
  let deferredPrompt = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIPad = () => /ipad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari = () => isIOS() && !/crios|fxios|edgios|opios|gsa\/|fban|fbav|instagram/i.test(navigator.userAgent);

  function showSheet() {
    const steps = isIOS() ? (isIOSSafari() ? 'stepsIOS' : 'stepsIOSOther') : 'stepsOther';
    const ol = $('#install-steps'); ol.textContent = '';
    I18N[state.lang][steps].forEach(txt => { const li = document.createElement('li'); li.textContent = txt; ol.append(li); });
    $('#install-sheet').hidden = false;
    $('#sheet-close').focus();
    if (isIOSSafari()) {
      const arrow = $('#share-arrow');
      arrow.querySelector('span').textContent = t('shareHere');
      arrow.classList.toggle('top', isIPad());
      arrow.hidden = false;
    }
    $('#profile-opt').hidden = !isIOS();
  }

  function hideSheet() { $('#install-sheet').hidden = true; $('#share-arrow').hidden = true; }

  async function install() {
    hideBanner(false);
    if (deferredPrompt) {
      const p = deferredPrompt; deferredPrompt = null;
      p.prompt();
      try { await p.userChoice; } catch (e) { /* ignore */ }
      return;
    }
    showSheet();
  }

  function showBanner() {
    if (isStandalone()) return;
    let until = 0; try { until = +localStorage.getItem(BANNER_KEY) || 0; } catch (e) {}
    if (Date.now() < until) return;
    $('#install-banner').hidden = false;
  }
  function hideBanner(snooze) {
    $('#install-banner').hidden = true;
    if (snooze) { try { localStorage.setItem(BANNER_KEY, String(Date.now() + 3 * 864e5)); } catch (e) {} }
  }

  function initPWA() {
    if (isNative) return;
    const btn = $('#install');
    if (!isStandalone()) btn.hidden = false;
    btn.addEventListener('click', install);
    $('#banner-install').addEventListener('click', install);
    $('#banner-later').addEventListener('click', () => hideBanner(true));
    // GitHub Pages serves .mobileconfig as octet-stream; hand Safari a blob with the right type so iOS offers to install it.
    $('#profile-btn').addEventListener('click', async e => {
      e.preventDefault();
      try {
        const buf = await (await fetch('paymana.mobileconfig', { cache: 'no-store' })).arrayBuffer();
        location.href = URL.createObjectURL(new Blob([buf], { type: 'application/x-apple-aspen-config' }));
      } catch (err) { location.href = 'paymana.mobileconfig'; }
    });
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault(); deferredPrompt = e; btn.hidden = false; showBanner();
    });
    window.addEventListener('appinstalled', () => {
      deferredPrompt = null; btn.hidden = true; hideBanner(false); toast(t('installed'));
    });
    // iPhone has no install event, so offer the guide a moment after the page opens.
    if (isIOS() && !isStandalone()) setTimeout(showBanner, 2500);
    $('#sheet-close').addEventListener('click', () => { hideSheet(); btn.focus(); });
    $('#install-sheet').addEventListener('click', e => { if (e.target.id === 'install-sheet') hideSheet(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hideSheet(); });
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  // ---------- شروع ----------
  function init() {
    load();

    $$('.lang button').forEach(b => b.addEventListener('click', () => {
      state.lang = b.dataset.lang;
      applyLang();
      save();
    }));

    const tabs = $$('[role="tab"]');
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => { setCat(b.dataset.cat); save(); });
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        // در صفحهٔ راست‌به‌چپ، ArrowLeft یعنی «بعدی»
        const step = e.key === 'ArrowLeft' ? 1 : -1;
        const next = tabs[(i + step + tabs.length) % tabs.length];
        setCat(next.dataset.cat, true);
        save();
      });
    });

    $('#value').addEventListener('input', e => {
      state.sel[state.cat].value = e.target.value;
      renderResults();
      save();
    });

    $('#unit').addEventListener('change', e => {
      state.sel[state.cat].unit = e.target.value;
      renderResults();
      save();
    });

    // لمس یک سطر: همان واحد، واحد اصلی می‌شود
    $('#results').addEventListener('click', e => {
      const btn = e.target.closest('.row');
      if (!btn) return;
      const cat = state.cat;
      const s = state.sel[cat];
      const base = toNum(s.value) * factor(cat, s.unit);
      const id = btn.dataset.unit;
      s.value = plain.format(base / factor(cat, id));
      s.unit = id;
      $('#value').value = s.value;
      $('#unit').value = id;
      renderResults();
      save();
    });

    $('#edit-list').addEventListener('input', e => {
      const input = e.target.closest('input');
      if (!input) return;
      state.over[state.cat][input.dataset.unit] = input.value;
      if (state.preset !== 'custom') { state.preset = 'custom'; renderPresets(); }
      renderResults();
      save();
    });

    // بازگشت به اندازه‌های کابل برای همهٔ دسته‌ها
    $('#reset-values').addEventListener('click', () => {
      applyPreset('kabul');
      save();
    });

    $('#preset').addEventListener('change', e => {
      applyPreset(e.target.value);
      save();
    });

    $('#copy').addEventListener('click', copy);
    $('#share').addEventListener('click', share);
    $('#share').hidden = !canShare();
    if (isNative) initNative();
    initPWA();

    setCat(state.cat);
    applyLang();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
