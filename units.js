/* پیمانه — واحدها و حساب تبدیل. بدون وابستگی به صفحه، تا با تست‌ها هم بررسی شود (npm test). */
(function (root) {
  'use strict';

  // هر واحد: [شناسه، ضریب نسبت به واحد پایه، نوع]  (m = امروزی، t = سنتی و قابل ویرایش)
  // واحد پایه: وزن = کیلوگرام، زمین = متر مربع، طول = متر
  // مقدارهای پیش‌فرض بر پایهٔ واحدهای کابل است (منبع: پژواک و ویکی‌پیدیا) و در ولایت‌ها فرق می‌کند.
  const CATS = {
    weight: {
      base: 'kg',
      units: [
        ['g', 0.001, 'm'], ['kg', 1, 'm'], ['ton', 1000, 'm'],
        ['nakhud', 0.000192, 't'], ['misqal', 0.004608, 't'], ['tola', 0.011664, 't'],
        ['khurd', 0.1104, 't'], ['pao', 0.4416, 't'], ['charak', 1.7664, 't'],
        ['man', 4.5, 't'], ['seer', 7.0656, 't'], ['kharwar', 565.248, 't']
      ]
    },
    area: {
      base: 'm2',
      units: [
        ['m2', 1, 'm'], ['ha', 10000, 'm'], ['acre', 4046.8564224, 'm'],
        ['biswasa', 5, 't'], ['biswa', 100, 't'], ['jerib', 2000, 't']
      ]
    },
    length: {
      base: 'm',
      units: [
        ['cm', 0.01, 'm'], ['m', 1, 'm'], ['km', 1000, 'm'], ['inch', 0.0254, 'm'], ['foot', 0.3048, 'm'],
        ['girah', 0.0665625, 't'], ['gazMimar', 0.838, 't'], ['gaz', 1.065, 't']
      ]
    }
  };

  // پیش‌فرض‌های ولایت‌ها: فقط واحدهایی که با کابل فرق دارند. منبع هر عدد کنار آن نوشته شده است.
  // نام‌ها در script.js (p_<id>) است. فقط مقدارهایی آمده که منبع معتبر دارد؛ واحدهای دیگر همان کابل می‌ماند.
  const PRESETS = {
    kabul: { values: {}, src: 'Pajhwok, Wikipedia' },
    // سیر مزار ۱۴ کیلو: AREU (Rout 2008؛ بلخ و بدخشان 2013)، Tufts 2010، MEDA/MISFA 2009. خروار = ۸۰ سیر: FAO 2012.
    balkh: { values: { weight: { seer: 14, kharwar: 1120 } }, src: 'AREU 2008, 2013; Tufts 2010; FAO 2012' },
    // من هرات ۴ کیلو: AREU (Rout 2008؛ مالداری 2007). خروار ۴۰۰ کیلو: Fitzherbert، راهنمای علوفهٔ UNEP.
    herat: { values: { weight: { man: 4, kharwar: 400 } }, src: 'AREU 2007, 2008; UNEP (Fitzherbert)' },
    // من قندهار ۴٫۵ کیلو: AREU 2008، AREU 2016، GI-TOC 2024. خروار ۴۵۰ کیلو: Fitzherbert، UNEP.
    kandahar: { values: { weight: { man: 4.5, kharwar: 450 } }, src: 'AREU 2008, 2016; GI-TOC 2024; UNEP' },
    // سیر ننگرهار همان سیر کابل (حدود ۷ کیلو) و من ۴٫۵ کیلو: AREU 2011.
    nangarhar: { values: {}, src: 'AREU 2011' },
    // بدخشان و بامیان سیر کابلی به کار می‌برند: AREU 2004، 2013.
    badakhshan: { values: {}, src: 'AREU 2004, 2013' },
    bamyan: { values: {}, src: 'AREU 2004' }
  };

  /** ارقام فارسی و عربی، جداکننده‌ها و ممیز فارسی را به عدد تبدیل می‌کند؛ عدد نامعتبر یا منفی = 0 */
  function toNum(v) {
    if (v == null) return 0;
    const s = String(v)
      .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632))
      .replace(/٫/g, '.')
      .replace(/[٬,،\s]/g, '');
    const n = parseFloat(s);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  /** ضریب یک واحد؛ برای واحد سنتی، مقدار دستی کاربر (over) اگر معتبر باشد جای پیش‌فرض را می‌گیرد. */
  function factor(cat, id, over) {
    const u = CATS[cat] && CATS[cat].units.find(x => x[0] === id);
    if (!u) return 1;
    if (u[2] === 't' && over) {
      const o = toNum(over[id]);
      if (o > 0) return o;
    }
    return u[1];
  }

  /** مقدار value از واحد from را به همهٔ واحدهای دسته تبدیل می‌کند: [{id, value, factor, kind}] */
  function convertAll(cat, value, from, over) {
    const v = toNum(value);
    if (!v || !CATS[cat]) return [];
    const base = v * factor(cat, from, over);
    return CATS[cat].units.map(([id, , kind]) => {
      const f = factor(cat, id, over);
      return { id, value: base / f, factor: f, kind };
    });
  }

  const api = { CATS, PRESETS, toNum, factor, convertAll };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaymanaUnits = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
