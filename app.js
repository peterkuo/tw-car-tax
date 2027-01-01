'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'tw-car-tax.language';
const stateStorageKey = 'tw-car-tax.state.v1';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show', 'interactive');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 1800, undoLabel = '', onUndo = null) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.replaceChildren();
  const msgSpan = document.createElement('span');
  msgSpan.textContent = String(message ?? '');
  toast.append(msgSpan);

  if (undoLabel && typeof onUndo === 'function') {
    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'toast-undo';
    undoBtn.textContent = undoLabel;
    undoBtn.onclick = () => {
      clearTimeout(toastTimer);
      hideToast();
      onUndo();
    };
    toast.append(undoBtn);
    toast.classList.add('interactive');
  } else {
    toast.classList.remove('interactive');
  }

  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

// --- Statutory Taiwan Vehicle Tax Tables (MOF & MOTC Highway Bureau) ---
const CAR_LICENSE_CC = [
  [500, 1620, '≤ 500 c.c.'],
  [600, 2160, '501 – 600 c.c.'],
  [1200, 4320, '601 – 1,200 c.c.'],
  [1800, 7120, '1,201 – 1,800 c.c.'],
  [2400, 11230, '1,801 – 2,400 c.c.'],
  [3000, 15210, '2,401 – 3,000 c.c.'],
  [4200, 28220, '3,001 – 4,200 c.c.'],
  [5400, 46170, '4,201 – 5,400 c.c.'],
  [6600, 69690, '5,401 – 6,600 c.c.'],
  [7800, 117000, '6,601 – 7,800 c.c.'],
  [Infinity, 151200, '≥ 7,801 c.c.']
];

const CAR_FUEL_CC = [
  [500, 2160, 1296, '≤ 500 c.c.'],
  [600, 2880, 1728, '501 – 600 c.c.'],
  [1200, 4320, 2592, '601 – 1,200 c.c.'],
  [1800, 4800, 2880, '1,201 – 1,800 c.c.'],
  [2400, 6180, 3708, '1,801 – 2,400 c.c.'],
  [3000, 7200, 4320, '2,401 – 3,000 c.c.'],
  [3600, 8640, 5184, '3,001 – 3,600 c.c.'],
  [4200, 9810, 5886, '3,601 – 4,200 c.c.'],
  [4800, 11220, 6732, '4,201 – 4,800 c.c.'],
  [5400, 12180, 7308, '4,801 – 5,400 c.c.'],
  [6000, 13080, 7848, '5,401 – 6,000 c.c.'],
  [6600, 13950, 8370, '6,001 – 6,600 c.c.'],
  [7200, 14910, 8946, '6,601 – 7,200 c.c.'],
  [Infinity, 15720, 9432, '≥ 7,201 c.c.']
];

const MOTO_LICENSE_CC = [
  [150, 0, '≤ 150 c.c.'],
  [250, 800, '151 – 250 c.c.'],
  [500, 1620, '251 – 500 c.c.'],
  [600, 2160, '501 – 600 c.c.'],
  [1200, 4320, '601 – 1,200 c.c.'],
  [1800, 7120, '1,201 – 1,800 c.c.'],
  [Infinity, 11230, '≥ 1,801 c.c.']
];

const MOTO_FUEL_CC = [
  [50, 300, '≤ 50 c.c.'],
  [125, 450, '51 – 125 c.c.'],
  [250, 600, '126 – 250 c.c.'],
  [500, 900, '251 – 500 c.c.'],
  [600, 1200, '501 – 600 c.c.'],
  [1200, 1800, '601 – 1,200 c.c.'],
  [Infinity, 2010, '≥ 1,201 c.c.']
];

const TRUCK_LICENSE_CC = [
  [500, 900, '≤ 500 c.c.'],
  [600, 1080, '501 – 600 c.c.'],
  [1200, 1800, '601 – 1,200 c.c.'],
  [1800, 2700, '1,201 – 1,800 c.c.'],
  [2400, 3600, '1,801 – 2,400 c.c.'],
  [3000, 4500, '2,401 – 3,000 c.c.'],
  [3600, 5400, '3,001 – 3,600 c.c.'],
  [4200, 6300, '3,601 – 4,200 c.c.'],
  [4800, 7200, '4,201 – 4,800 c.c.'],
  [5400, 8100, '4,801 – 5,400 c.c.'],
  [6000, 9000, '5,401 – 6,000 c.c.'],
  [6600, 9900, '6,001 – 6,600 c.c.'],
  [7200, 10800, '6,601 – 7,200 c.c.'],
  [7800, 11700, '7,201 – 7,800 c.c.'],
  [8400, 12600, '7,801 – 8,400 c.c.'],
  [9000, 13500, '8,401 – 9,000 c.c.'],
  [9600, 14400, '9,001 – 9,600 c.c.'],
  [10200, 15300, '9,601 – 10,200 c.c.'],
  [Infinity, 16200, '≥ 10,201 c.c.']
];

const TRUCK_FUEL_CC = [
  [500, 2160, 1296, '≤ 500 c.c.'],
  [600, 2880, 1728, '501 – 600 c.c.'],
  [1200, 4320, 2592, '601 – 1,200 c.c.'],
  [1800, 4800, 2880, '1,201 – 1,800 c.c.'],
  [2400, 7710, 4626, '1,801 – 2,400 c.c.'],
  [3000, 9900, 5940, '2,401 – 3,000 c.c.'],
  [3600, 11880, 7128, '3,001 – 3,600 c.c.'],
  [4200, 13500, 8100, '3,601 – 4,200 c.c.'],
  [4800, 15420, 9252, '4,201 – 4,800 c.c.'],
  [5400, 16740, 10044, '4,801 – 5,400 c.c.'],
  [6000, 18000, 10800, '5,401 – 6,000 c.c.'],
  [6600, 19170, 11502, '6,001 – 6,600 c.c.'],
  [7200, 20490, 12294, '6,601 – 7,200 c.c.'],
  [Infinity, 25530, 15318, '≥ 7,201 c.c.']
];

const EV_CAR_LICENSE = [
  [38, 38.6, 1620, '≤ 38 HP / 38.6 PS'],
  [56, 56.8, 2160, '38.1–56 HP / 38.7–56.8 PS'],
  [83, 84.2, 4320, '56.1–83 HP / 56.9–84.2 PS'],
  [182, 184.7, 7120, '83.1–182 HP / 84.3–184.7 PS'],
  [262, 265.9, 11230, '182.1–262 HP / 184.8–265.9 PS'],
  [322, 326.8, 15210, '262.1–322 HP / 266.0–326.8 PS'],
  [414, 420.2, 28220, '322.1–414 HP / 326.9–420.2 PS'],
  [469, 476.0, 46170, '414.1–469 HP / 420.3–476.0 PS'],
  [509, 516.6, 69690, '469.1–509 HP / 476.1–516.6 PS'],
  [Infinity, Infinity, 117000, '≥ 509.1 HP / 516.7 PS']
];

const EV_MOTO_LICENSE = [
  [20.19, 21.54, 0, '≤ 20.19 HP / 21.54 PS'],
  [40.03, 42.71, 800, '20.20–40.03 HP / 21.55–42.71 PS'],
  [50.07, 53.43, 1620, '40.04–50.07 HP / 42.72–53.43 PS'],
  [58.79, 62.73, 2160, '50.08–58.79 HP / 53.44–62.73 PS'],
  [114.11, 121.76, 4320, '58.80–114.11 HP / 62.74–121.76 PS'],
  [Infinity, Infinity, 7120, '≥ 114.12 HP / 121.77 PS']
];

const EV_TRUCK_LICENSE = [
  [138, 140.1, 4500, '≤ 138 HP / 140.1 PS'],
  [200, 203.0, 6300, '138.1–200 HP / 140.2–203.0 PS'],
  [247, 250.7, 8100, '200.1–247 HP / 203.1–250.7 PS'],
  [286, 290.3, 9900, '247.1–286 HP / 250.8–290.3 PS'],
  [336, 341.0, 11700, '286.1–336 HP / 290.4–341.0 PS'],
  [361, 366.4, 13500, '336.1–361 HP / 341.1–366.4 PS'],
  [Infinity, Infinity, 15300, '≥ 361.1 HP / 366.5 PS']
];

const PRESETS = {
  car: {
    ice: [1200, 1500, 1800, 2000, 2400, 3000],
    ev: [180, 204, 283, 450]
  },
  moto: {
    ice: [125, 150, 250, 300, 550, 900],
    ev: [10, 25, 45]
  },
  truck: {
    ice: [1500, 1800, 2400, 2800],
    ev: [138, 180, 220]
  }
};

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultState() {
  return {
    schemaVersion: 1,
    type: 'car',
    fuel: 'gasoline',
    spec: 1800,
    evUnit: 'hp',
    evSimulate: false,
    date: todayISO(),
    rule: 'buyer'
  };
}

function parseHashParams() {
  const raw = location.hash ? location.hash.slice(1) : '';
  if (!raw) return null;
  const p = new URLSearchParams(raw);
  const patch = {};
  const t = p.get('type');
  if (t === 'car' || t === 'moto' || t === 'truck') patch.type = t;
  const f = p.get('fuel');
  if (f === 'gasoline' || f === 'diesel' || f === 'ev') patch.fuel = f;
  const s = Number(p.get('spec'));
  if (Number.isFinite(s) && s > 0 && s <= 50000) patch.spec = s;
  const u = p.get('unit');
  if (u === 'hp' || u === 'ps') patch.evUnit = u;
  const d = p.get('date');
  if (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && parseISODate(d)) patch.date = d;
  const r = p.get('rule');
  if (r === 'buyer' || r === 'seller') patch.rule = r;
  const evs = p.get('evsim');
  if (evs === '1' || evs === '0') patch.evSimulate = evs === '1';
  return Object.keys(patch).length ? patch : null;
}

function loadState() {
  const base = defaultState();
  try {
    const saved = localStorage.getItem(stateStorageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        if (parsed.type === 'car' || parsed.type === 'moto' || parsed.type === 'truck') base.type = parsed.type;
        if (parsed.fuel === 'gasoline' || parsed.fuel === 'diesel' || parsed.fuel === 'ev') base.fuel = parsed.fuel;
        if (Number.isFinite(Number(parsed.spec)) && Number(parsed.spec) > 0) base.spec = Number(parsed.spec);
        if (parsed.evUnit === 'hp' || parsed.evUnit === 'ps') base.evUnit = parsed.evUnit;
        if (typeof parsed.evSimulate === 'boolean') base.evSimulate = parsed.evSimulate;
        if (typeof parsed.date === 'string' && parseISODate(parsed.date)) base.date = parsed.date;
        if (parsed.rule === 'buyer' || parsed.rule === 'seller') base.rule = parsed.rule;
      }
    }
  } catch {}
  const fromHash = parseHashParams();
  if (fromHash) Object.assign(base, fromHash);
  if (base.type === 'moto' && base.fuel === 'diesel') base.fuel = 'gasoline';
  return base;
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function parseISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (y < 1900 || y > 2100) return null;
  const utc = Date.UTC(y, m - 1, d);
  const dt = new Date(utc);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return { year: y, month: m, day: d, utc };
}

function lookupTier(table, value) {
  for (const row of table) {
    if (value <= row[0]) return row;
  }
  return table[table.length - 1];
}

function lookupEvTier(table, value, unit) {
  const idx = unit === 'ps' ? 1 : 0;
  for (const row of table) {
    if (value <= row[idx]) return row;
  }
  return table[table.length - 1];
}

function computeTaxes(s) {
  const spec = Number(s.spec);
  if (!Number.isFinite(spec) || spec <= 0) {
    return { valid: false, annualLicense: 0, annualFuel: 0, statutoryLicense: 0, tierLabel: '' };
  }
  if (s.fuel === 'ev') {
    const evTable = s.type === 'car' ? EV_CAR_LICENSE : s.type === 'moto' ? EV_MOTO_LICENSE : EV_TRUCK_LICENSE;
    const row = lookupEvTier(evTable, spec, s.evUnit);
    const statutoryLicense = row[2];
    const annualLicense = s.evSimulate ? statutoryLicense : 0;
    return {
      valid: true,
      annualLicense,
      annualFuel: 0,
      statutoryLicense,
      tierLabel: row[3]
    };
  }
  if (s.type === 'moto') {
    const lic = lookupTier(MOTO_LICENSE_CC, spec);
    const fuel = lookupTier(MOTO_FUEL_CC, spec);
    return {
      valid: true,
      annualLicense: lic[1],
      annualFuel: fuel[1],
      statutoryLicense: lic[1],
      tierLabel: lic[2]
    };
  }
  if (s.type === 'truck') {
    const lic = lookupTier(TRUCK_LICENSE_CC, spec);
    const fuel = lookupTier(TRUCK_FUEL_CC, spec);
    const fuelFee = s.fuel === 'diesel' ? fuel[2] : fuel[1];
    return {
      valid: true,
      annualLicense: lic[1],
      annualFuel: fuelFee,
      statutoryLicense: lic[1],
      tierLabel: lic[2]
    };
  }
  const lic = lookupTier(CAR_LICENSE_CC, spec);
  const fuel = lookupTier(CAR_FUEL_CC, spec);
  const fuelFee = s.fuel === 'diesel' ? fuel[2] : fuel[1];
  return {
    valid: true,
    annualLicense: lic[1],
    annualFuel: fuelFee,
    statutoryLicense: lic[1],
    tierLabel: lic[2]
  };
}

function computeSplit(s) {
  const taxes = computeTaxes(s);
  const parsedDate = parseISODate(s.date) || parseISODate(todayISO());
  const totalDays = isLeapYear(parsedDate.year) ? 366 : 365;
  const jan1 = Date.UTC(parsedDate.year, 0, 1);
  const dayIndex = Math.round((parsedDate.utc - jan1) / 86400000);
  const sellerDays = s.rule === 'seller' ? dayIndex + 1 : dayIndex;
  const buyerDays = totalDays - sellerDays;

  const buyerLicense = Math.round(taxes.annualLicense * buyerDays / totalDays);
  const sellerLicense = taxes.annualLicense - buyerLicense;
  const buyerFuel = Math.round(taxes.annualFuel * buyerDays / totalDays);
  const sellerFuel = taxes.annualFuel - buyerFuel;

  const annualTotal = taxes.annualLicense + taxes.annualFuel;
  const buyerTotal = buyerLicense + buyerFuel;
  const sellerTotal = sellerLicense + sellerFuel;

  return {
    ...taxes,
    year: parsedDate.year,
    leap: totalDays === 366,
    totalDays,
    sellerDays,
    buyerDays,
    buyerLicense,
    sellerLicense,
    buyerFuel,
    sellerFuel,
    annualTotal,
    buyerTotal,
    sellerTotal
  };
}

const fmtInt = n => Number(n).toLocaleString('en-US');
const fmtMoney = n => 'NT$ ' + fmtInt(n);
const fmtTpl = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

let state = loadState();
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLangCode() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function renderPresets() {
  const container = el('presetChips');
  const list = state.fuel === 'ev' ? PRESETS[state.type].ev : PRESETS[state.type].ice;
  const unit = state.fuel === 'ev'
    ? (state.evUnit === 'ps' ? 'PS' : 'HP')
    : 'cc';
  container.replaceChildren();
  for (const val of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn' + (Number(state.spec) === val ? ' active' : '');
    btn.textContent = `${fmtInt(val)} ${unit}`;
    btn.onclick = () => {
      state.spec = val;
      el('specInput').value = String(val);
      saveState();
      render();
    };
    container.append(btn);
  }
}

function render() {
  const code = currentLangCode();
  const t = messages[code];

  // Sync segmented buttons
  for (const btn of document.querySelectorAll('[data-type]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.type === state.type));
  }
  for (const btn of document.querySelectorAll('[data-fuel]')) {
    const isMotoDiesel = state.type === 'moto' && btn.dataset.fuel === 'diesel';
    btn.disabled = isMotoDiesel;
    btn.setAttribute('aria-pressed', String(btn.dataset.fuel === state.fuel));
  }
  for (const btn of document.querySelectorAll('[data-unit]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.unit === state.evUnit));
  }
  for (const btn of document.querySelectorAll('[data-rule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.rule === state.rule));
  }

  const isEv = state.fuel === 'ev';
  el('specLabel').dataset.text = isEv ? 'specLabelHp' : 'specLabelCc';
  el('specLabel').textContent = isEv ? t.specLabelHp : t.specLabelCc;
  el('evUnitGroup').hidden = !isEv;
  el('evSimWrap').hidden = !isEv;
  el('evSimulate').checked = Boolean(state.evSimulate);
  el('specUnitText').textContent = isEv ? (state.evUnit === 'ps' ? t.unitPs : t.unitHp) : t.unitCc;

  if (document.activeElement !== el('specInput')) {
    el('specInput').value = Number.isFinite(state.spec) && state.spec > 0 ? String(state.spec) : '';
  }
  el('transferDate').value = state.date;
  el('ruleHint').textContent = state.rule === 'seller' ? t.ruleHintSeller : t.ruleHintBuyer;

  renderPresets();

  const res = computeSplit(state);
  const tierEl = el('tierBadge');
  if (res.valid) {
    tierEl.classList.remove('invalid');
    tierEl.textContent = fmtTpl(t.tierMatched, { tier: res.tierLabel });
  } else {
    tierEl.classList.add('invalid');
    tierEl.textContent = t.tierInvalid;
  }

  const evBanner = el('evBanner');
  evBanner.hidden = !isEv;
  if (isEv) {
    el('evExemptText').textContent = t.evExemptBadge;
    el('evRefText').textContent = fmtTpl(t.evRefNote, { amount: fmtInt(res.statutoryLicense) });
  }

  el('yearMeta').textContent = fmtTpl(t.yearInfo, {
    year: res.year,
    yearType: res.leap ? t.yearLeap : t.yearCommon,
    totalDays: res.totalDays,
    sellerDays: res.sellerDays,
    buyerDays: res.buyerDays
  });

  el('buyerDaysTag').textContent = fmtTpl(t.daysFraction, { days: res.buyerDays, total: res.totalDays });
  el('sellerDaysTag').textContent = fmtTpl(t.daysFraction, { days: res.sellerDays, total: res.totalDays });

  el('buyerTotalOut').textContent = fmtMoney(res.buyerTotal);
  el('sellerTotalOut').textContent = fmtMoney(res.sellerTotal);

  el('annualLicenseCell').textContent = fmtInt(res.annualLicense);
  el('sellerLicenseCell').textContent = fmtInt(res.sellerLicense);
  el('buyerLicenseCell').textContent = fmtInt(res.buyerLicense);

  el('annualFuelCell').textContent = fmtInt(res.annualFuel);
  el('sellerFuelCell').textContent = fmtInt(res.sellerFuel);
  el('buyerFuelCell').textContent = fmtInt(res.buyerFuel);

  el('annualTotalCell').textContent = fmtMoney(res.annualTotal);
  el('sellerTotalCell').textContent = fmtMoney(res.sellerTotal);
  el('buyerTotalCell').textContent = fmtMoney(res.buyerTotal);

  const daily = (res.annualTotal / res.totalDays).toFixed(1);
  el('dailyRateNote').textContent = fmtTpl(t.dailyRateNote, { daily });
}

function buildShareHash() {
  const p = new URLSearchParams({
    type: state.type,
    fuel: state.fuel,
    spec: String(state.spec),
    date: state.date,
    rule: state.rule
  });
  if (state.fuel === 'ev') {
    p.set('unit', state.evUnit);
    if (state.evSimulate) p.set('evsim', '1');
  }
  return '#' + p.toString();
}

function buildShareSummary() {
  const t = messages[currentLangCode()];
  const res = computeSplit(state);
  const typeMap = { car: t.typeCar, moto: t.typeMoto, truck: t.typeTruck };
  const fuelMap = { gasoline: t.fuelGasoline, diesel: t.fuelDiesel, ev: t.fuelEv };
  const unit = state.fuel === 'ev' ? (state.evUnit === 'ps' ? t.unitPs : t.unitHp) : t.unitCc;
  const lines = [
    t.shareSummaryHeader,
    fmtTpl(t.shareVehicleLine, {
      vehicle: typeMap[state.type],
      power: fuelMap[state.fuel],
      spec: `${state.spec} ${unit}`,
      tier: res.tierLabel || '-'
    }),
    fmtTpl(t.shareDateLine, {
      date: state.date,
      yearType: res.leap ? t.yearLeap : t.yearCommon,
      totalDays: res.totalDays,
      rule: state.rule === 'seller' ? t.ruleSeller : t.ruleBuyer
    }),
    fmtTpl(t.shareAnnualLine, {
      annual: fmtInt(res.annualTotal),
      license: fmtInt(res.annualLicense),
      fuel: fmtInt(res.annualFuel)
    }),
    fmtTpl(t.shareBuyerLine, {
      buyerDays: res.buyerDays,
      buyer: fmtInt(res.buyerTotal),
      bLicense: fmtInt(res.buyerLicense),
      bFuel: fmtInt(res.buyerFuel)
    }),
    fmtTpl(t.shareSellerLine, {
      sellerDays: res.sellerDays,
      seller: fmtInt(res.sellerTotal),
      sLicense: fmtInt(res.sellerLicense),
      sFuel: fmtInt(res.sellerFuel)
    })
  ];
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const shareUrl = location.origin + location.pathname + buildShareHash();
    lines.push(shareUrl);
  }
  return lines.join('\n');
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function translate() {
  const code = currentLangCode();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.docTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  if (el('moreApps')) el('moreApps').setAttribute('aria-label', t.moreAppsLabel);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'tw-car-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

// --- Event wiring ---
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();
el('close').onclick = () => dialog.close();

for (const btn of document.querySelectorAll('[data-type]')) {
  btn.onclick = () => {
    const nextType = btn.dataset.type;
    if (state.type === nextType) return;
    state.type = nextType;
    if (nextType === 'moto' && state.fuel === 'diesel') state.fuel = 'gasoline';
    // Adjust default spec smoothly when switching vehicle category
    if (state.fuel === 'ev') {
      state.spec = PRESETS[nextType].ev[nextType === 'moto' ? 1 : 0];
    } else {
      state.spec = nextType === 'moto' ? 125 : nextType === 'truck' ? 1500 : 1800;
    }
    el('specInput').value = String(state.spec);
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-fuel]')) {
  btn.onclick = () => {
    const nextFuel = btn.dataset.fuel;
    if (btn.disabled || state.fuel === nextFuel) return;
    const wasEv = state.fuel === 'ev';
    const nowEv = nextFuel === 'ev';
    state.fuel = nextFuel;
    if (wasEv !== nowEv) {
      state.spec = nowEv
        ? PRESETS[state.type].ev[state.type === 'moto' ? 1 : 0]
        : (state.type === 'moto' ? 125 : state.type === 'truck' ? 1500 : 1800);
      el('specInput').value = String(state.spec);
    }
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-unit]')) {
  btn.onclick = () => {
    const nextUnit = btn.dataset.unit;
    if (state.evUnit === nextUnit) return;
    if (Number.isFinite(state.spec) && state.spec > 0) {
      state.spec = nextUnit === 'ps'
        ? Math.round(state.spec * 1.01387 * 10) / 10
        : Math.round((state.spec / 1.01387) * 10) / 10;
      el('specInput').value = String(state.spec);
    }
    state.evUnit = nextUnit;
    saveState();
    render();
  };
}

el('specInput').addEventListener('input', () => {
  const val = Number(el('specInput').value);
  state.spec = Number.isFinite(val) && val > 0 ? val : 0;
  saveState();
  render();
});

el('evSimulate').addEventListener('change', () => {
  state.evSimulate = el('evSimulate').checked;
  saveState();
  render();
});

el('transferDate').addEventListener('change', () => {
  const v = el('transferDate').value;
  if (parseISODate(v)) {
    state.date = v;
    saveState();
    render();
  }
});

el('todayBtn').onclick = () => {
  state.date = todayISO();
  el('transferDate').value = state.date;
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-rule]')) {
  btn.onclick = () => {
    const nextRule = btn.dataset.rule;
    if (state.rule === nextRule) return;
    state.rule = nextRule;
    saveState();
    render();
  };
}

el('copyResult').onclick = async () => {
  const t = messages[currentLangCode()];
  const text = buildShareSummary();
  const ok = await copyText(text);
  showToast(ok ? t.copiedToast : t.copyFailedToast);
};

el('shareResult').onclick = async () => {
  const t = messages[currentLangCode()];
  const summary = buildShareSummary();
  if (navigator.share) {
    try {
      const shareData = { title: t.docTitle, text: summary };
      if (location.protocol === 'http:' || location.protocol === 'https:') {
        shareData.url = location.origin + location.pathname + buildShareHash();
      }
      await navigator.share(shareData);
      showToast(t.sharedToast);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyText(summary);
  showToast(ok ? t.copiedToast : t.copyFailedToast);
};

el('resetDefaults').onclick = () => {
  const t = messages[currentLangCode()];
  const prev = { ...state };
  state = defaultState();
  el('specInput').value = String(state.spec);
  saveState();
  render();
  showToast(t.resetToast, 4000, t.undoBtn, () => {
    state = prev;
    el('specInput').value = String(state.spec);
    saveState();
    render();
  });
};

window.addEventListener('hashchange', () => {
  const fromHash = parseHashParams();
  if (fromHash) {
    state = { ...state, ...fromHash };
    if (state.type === 'moto' && state.fuel === 'diesel') state.fuel = 'gasoline';
    el('specInput').value = String(state.spec);
    saveState();
    render();
  }
});

// Keyboard shortcuts: '?' opens Help when not typing in an input; 'Esc' closes dialog.
document.addEventListener('keydown', event => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (event.key === '?' && !typing && !dialog.open) {
    event.preventDefault();
    dialog.showModal();
  }
});

// Global error fallback (never leave user on a silent broken screen)
window.addEventListener('error', () => {
  showToast('Unexpected error — reload or reset if needed.', 3000);
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error — reload or reset if needed.', 3000);
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
