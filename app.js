'use strict';

// Single source of truth: compiled calculator-kit runtime + declarative descriptor.
const _calcKit = typeof CalculatorKit !== 'undefined'
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _calcDescriptor = typeof CalculatorDescriptor !== 'undefined'
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

const LAW_META = Object.freeze({
  region: "TW",
  taxYear: "2026",
  effectiveFrom: "2026-01-01",
  reviewDue: "2027-01-15",
  authority: "財政部賦稅署／交通部公路局 (MOF & MOTC Highway Bureau)",
  officialUrl: "https://www.etax.nat.gov.tw/",
  timeZone: "Asia/Taipei",
  ...(_calcDescriptor?.LAW_META || {})
});
const _calcEngine = _calcKit.createCalculatorEngine(_calcDescriptor);
const _ruleParams = _calcDescriptor.params[_calcDescriptor.ruleSets[0].paramsRef];

const el = id => document.getElementById(id);
const langStorageKey = 'tw-car-tax.language';
const stateStorageKey = 'tw-car-tax.state.v1';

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

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function parseISODate(iso) {
  const res = _calcKit.parseStrictIsoDate(iso);
  if (res.status !== 'ok') return null;
  const v = res.value;
  return { year: v.year, month: v.month, day: v.day, utc: Date.UTC(v.year, v.month - 1, v.day) };
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultState() {
  const today = todayISO();
  const withinWindow = today >= _calcDescriptor.ruleSets[0].from && today < _calcDescriptor.ruleSets[0].toExclusive;
  return {
    schemaVersion: 1,
    type: 'car',
    fuel: 'gasoline',
    spec: 1800,
    evUnit: 'hp',
    evSimulate: false,
    date: withinWindow ? today : _calcDescriptor.LAW_META.effectiveFrom,
    rule: 'buyer'
  };
}

function getTierLabel(s) {
  const parsedSpec = _calcKit.parseStrictInputNumber(String(s.spec ?? ''), {
    digits: 2,
    decimal: '.',
    allowGrouping: false,
    signed: false,
    min: 1n,
    max: 5000000n
  });
  if (parsedSpec.status !== 'ok') return '';
  let table = _ruleParams.carLicenseCc;
  if (s.fuel === 'ev') {
    if (s.type === 'moto') table = s.evUnit === 'ps' ? _ruleParams.evMotoLicensePs : _ruleParams.evMotoLicenseHp;
    else if (s.type === 'truck') table = s.evUnit === 'ps' ? _ruleParams.evTruckLicensePs : _ruleParams.evTruckLicenseHp;
    else table = s.evUnit === 'ps' ? _ruleParams.evCarLicensePs : _ruleParams.evCarLicenseHp;
  } else if (s.type === 'moto') {
    table = _ruleParams.motoLicenseCc;
  } else if (s.type === 'truck') {
    table = _ruleParams.truckLicenseCc;
  }
  const val = parsedSpec.value;
  for (const row of table) {
    if (row.upTo === null || val <= BigInt(row.upTo)) return row.label || '';
  }
  return table[table.length - 1]?.label || '';
}

function normalizeSpecRaw(raw) {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'number') return Number.isFinite(raw) ? String(raw) : '';
  return String(raw).trim();
}

function computeSplit(s) {
  const rawSpec = normalizeSpecRaw(s.spec);
  const evalDate = typeof s.date === 'string' ? s.date.trim() : '';
  const evalRes = _calcEngine.evaluate({
    type: s.type,
    fuel: s.type === 'moto' && s.fuel === 'diesel' ? 'gasoline' : s.fuel,
    spec: rawSpec,
    evUnit: s.evUnit,
    evSimulate: Boolean(s.evSimulate),
    date: evalDate,
    rule: s.rule
  }, { evaluationDate: evalDate });

  if (!evalRes.actionsAllowed) {
    return {
      valid: false,
      status: evalRes.status,
      errorField: evalRes.errorField || 'spec',
      reason: evalRes.reason || 'invalid-calculation',
      annualLicense: 0,
      annualFuel: 0,
      statutoryLicense: 0,
      tierLabel: '',
      year: 0,
      leap: false,
      totalDays: 0,
      sellerDays: 0,
      buyerDays: 0,
      buyerLicense: 0,
      sellerLicense: 0,
      buyerFuel: 0,
      sellerFuel: 0,
      annualTotal: 0,
      buyerTotal: 0,
      sellerTotal: 0
    };
  }

  const o = evalRes.snapshot.outputs;
  const n = _calcKit.toSafeIntegerOrThrow;
  return {
    valid: true,
    status: 'ok',
    errorField: null,
    reason: null,
    annualLicense: n(o.licenseTaxTwd),
    annualFuel: n(o.fuelFeeTwd),
    statutoryLicense: n(o.statutoryLicense),
    tierLabel: getTierLabel({ ...s, spec: rawSpec }),
    year: n(o.year),
    leap: Boolean(o.leap),
    totalDays: n(o.totalDays),
    sellerDays: n(o.sellerDays),
    buyerDays: n(o.buyerDays),
    buyerLicense: n(o.buyerLicense),
    sellerLicense: n(o.sellerLicense),
    buyerFuel: n(o.buyerFuel),
    sellerFuel: n(o.sellerFuel),
    annualTotal: n(o.totalAnnualTwd),
    buyerTotal: n(o.buyerTotal),
    sellerTotal: n(o.sellerTotal),
    reviewNotice: evalRes.snapshot.reviewNotice
  };
}

function computeTaxes(s) {
  const res = computeSplit({ ...s, date: _calcDescriptor.LAW_META.effectiveFrom, rule: 'buyer' });
  if (!res.valid) {
    return { valid: false, annualLicense: 0, annualFuel: 0, statutoryLicense: 0, tierLabel: '' };
  }
  return {
    valid: true,
    annualLicense: res.annualLicense,
    annualFuel: res.annualFuel,
    statutoryLicense: res.statutoryLicense,
    tierLabel: res.tierLabel
  };
}

function parseHashParams() {
  const raw = typeof location !== 'undefined' && location.hash ? location.hash : '';
  const allowed = ['v', 'type', 'fuel', 'spec', 'unit', 'evUnit', 'date', 'rule', 'evsim', 'evSimulate'];
  const parsed = _calcKit.parseStrictScenarioHash(raw, allowed);
  if (parsed.status !== 'valid') return null;
  const p = parsed.params;
  const patch = {};
  if (p.type === 'car' || p.type === 'moto' || p.type === 'truck') patch.type = p.type;
  if (p.fuel === 'gasoline' || p.fuel === 'diesel' || p.fuel === 'ev') patch.fuel = p.fuel;
  if (p.spec !== undefined) {
    const sp = _calcKit.parseStrictInputNumber(p.spec, {
      digits: 2,
      decimal: '.',
      allowGrouping: false,
      signed: false,
      min: 1n,
      max: 5000000n
    });
    if (sp.status === 'ok') patch.spec = Number(p.spec);
  }
  const u = p.unit ?? p.evUnit;
  if (u === 'hp' || u === 'ps') patch.evUnit = u;
  if (p.date && parseISODate(p.date)) patch.date = p.date;
  if (p.rule === 'buyer' || p.rule === 'seller') patch.rule = p.rule;
  const evs = p.evsim ?? p.evSimulate;
  if (evs === '1' || evs === 'true') patch.evSimulate = true;
  else if (evs === '0' || evs === 'false') patch.evSimulate = false;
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
        const sp = _calcKit.parseStrictInputNumber(normalizeSpecRaw(parsed.spec), {
          digits: 2,
          decimal: '.',
          allowGrouping: false,
          signed: false,
          min: 1n,
          max: 5000000n
        });
        if (sp.status === 'ok') base.spec = Number(parsed.spec);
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

function saveState(s) {
  const res = computeSplit(s);
  if (!res.valid) return;
  try {
    const toPersist = {
      schemaVersion: 1,
      type: s.type,
      fuel: s.fuel,
      spec: Number(normalizeSpecRaw(s.spec)),
      evUnit: s.evUnit,
      evSimulate: Boolean(s.evSimulate),
      date: s.date,
      rule: s.rule
    };
    localStorage.setItem(stateStorageKey, JSON.stringify(toPersist));
  } catch {}
}

// --- Browser UI ---
const fmtInt = n => Number(n).toLocaleString('en-US');
const fmtMoney = n => 'NT$ ' + fmtInt(n);
const fmtTpl = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

if (typeof document !== 'undefined' && el('appTitle')) {
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  let toastTimer = 0;

  const hideToast = () => {
    if (!toast) return;
    toast.classList.remove('show', 'interactive');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  };

  const showToast = (message, durationMs = 1800, undoLabel = '', onUndo = null) => {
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
  };

  let state = loadState();
  let specDraft = normalizeSpecRaw(state.spec);
  let dateDraft = state.date;
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

  el('version').textContent = RELEASE + ' · Beta';
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  const currentLangCode = () => choice || detectLanguage(navigator.languages, navigator.language);

  const updateReviewNotice = () => {
    const notice = el('lawReview');
    if (!notice) return;
    const t = messages[currentLangCode()];
    const check = _calcKit.checkLawReviewDue(LAW_META, new Date());
    notice.hidden = !check.due;
    notice.textContent = t.lawReviewDue;
  };

  const renderPresets = () => {
    const container = el('presetChips');
    const list = state.fuel === 'ev' ? PRESETS[state.type].ev : PRESETS[state.type].ice;
    const unit = state.fuel === 'ev' ? (state.evUnit === 'ps' ? 'PS' : 'HP') : 'cc';
    container.replaceChildren();
    for (const val of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn' + (Number(specDraft) === val ? ' active' : '');
      btn.textContent = `${fmtInt(val)} ${unit}`;
      btn.onclick = () => {
        state.spec = val;
        specDraft = String(val);
        el('specInput').value = specDraft;
        saveState(state);
        render();
      };
      container.append(btn);
    }
  };

  const setRetractedOutputs = (t, res) => {
    const resultCard = document.querySelector('.result-card');
    if (resultCard) resultCard.classList.add('result-retracted');
    el('evBanner').hidden = true;
    el('tierBadge').classList.add('invalid');
    const isDateErr = res.errorField === 'date' || res.errorField === 'evaluationDate' || res.status === 'notApplicable';
    const msg = isDateErr ? t.dateOutOfWindow : t.entryInvalidSpec;
    el('tierBadge').hidden = !isDateErr;
    el('tierBadge').textContent = isDateErr ? msg : '';
    el('entryHint').hidden = isDateErr;
    el('entryHint').textContent = isDateErr ? '' : msg;
    el('specInput').setAttribute('aria-invalid', String(!isDateErr));
    el('transferDate').setAttribute('aria-invalid', String(isDateErr));
    el('specInput').parentElement?.classList.toggle('invalid', !isDateErr);

    for (const id of [
      'buyerTotalOut', 'sellerTotalOut',
      'annualLicenseCell', 'sellerLicenseCell', 'buyerLicenseCell',
      'annualFuelCell', 'sellerFuelCell', 'buyerFuelCell',
      'annualTotalCell', 'sellerTotalCell', 'buyerTotalCell',
      'buyerDaysTag', 'sellerDaysTag', 'yearMeta', 'dailyRateNote'
    ]) {
      el(id).textContent = '—';
    }
    el('copyResult').disabled = true;
    el('shareResult').disabled = true;
  };

  const render = () => {
    const code = currentLangCode();
    const t = messages[code];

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
      el('specInput').value = specDraft;
    }
    if (document.activeElement !== el('transferDate')) {
      el('transferDate').value = dateDraft;
    }
    el('ruleHint').textContent = state.rule === 'seller' ? t.ruleHintSeller : t.ruleHintBuyer;

    renderPresets();
    updateReviewNotice();

    const res = computeSplit({ ...state, spec: specDraft, date: dateDraft });
    if (!res.valid) {
      setRetractedOutputs(t, res);
      return;
    }

    const resultCard = document.querySelector('.result-card');
    if (resultCard) resultCard.classList.remove('result-retracted');
    el('entryHint').hidden = true;
    el('entryHint').textContent = '';
    el('specInput').setAttribute('aria-invalid', 'false');
    el('transferDate').setAttribute('aria-invalid', 'false');
    el('specInput').parentElement?.classList.remove('invalid');
    el('copyResult').disabled = false;
    el('shareResult').disabled = false;

    el('tierBadge').hidden = false;
    el('tierBadge').classList.remove('invalid');
    el('tierBadge').textContent = fmtTpl(t.tierMatched, { tier: res.tierLabel });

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
  };

  const buildShareHash = () => {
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
  };

  const buildShareSummary = () => {
    const t = messages[currentLangCode()];
    const res = computeSplit({ ...state, spec: specDraft, date: dateDraft });
    if (!res.valid) return '';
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
      lines.push(location.origin + location.pathname + buildShareHash());
    }
    return lines.join('\n');
  };

  const copyText = async text => {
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
  };

  const translate = () => {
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
  };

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

  window.addEventListener('pageshow', updateReviewNotice);
  document.addEventListener('visibilitychange', updateReviewNotice);

  el('help').onclick = () => dialog.showModal();
  el('close').onclick = () => dialog.close();

  const helpShareBtn = el('helpShareApp');
  if (helpShareBtn) {
    helpShareBtn.onclick = async () => {
      const t = messages[currentLangCode()];
      const u = (location.protocol === 'http:' || location.protocol === 'https:')
        ? (location.origin + location.pathname)
        : location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: document.title || '', url: u });
          showToast(t.sharedToast);
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      const ok = await copyText(u);
      showToast(ok ? t.sharedAppToast : t.copyFailedToast);
    };
  }

  for (const btn of document.querySelectorAll('[data-type]')) {
    btn.onclick = () => {
      const nextType = btn.dataset.type;
      if (state.type === nextType) return;
      state.type = nextType;
      if (nextType === 'moto' && state.fuel === 'diesel') state.fuel = 'gasoline';
      state.spec = state.fuel === 'ev'
        ? PRESETS[nextType].ev[nextType === 'moto' ? 1 : 0]
        : (nextType === 'moto' ? 125 : nextType === 'truck' ? 1500 : 1800);
      specDraft = String(state.spec);
      el('specInput').value = specDraft;
      saveState(state);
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
        specDraft = String(state.spec);
        el('specInput').value = specDraft;
      }
      saveState(state);
      render();
    };
  }

  for (const btn of document.querySelectorAll('[data-unit]')) {
    btn.onclick = () => {
      const nextUnit = btn.dataset.unit;
      if (state.evUnit === nextUnit) return;
      const curNum = Number(specDraft);
      if (Number.isFinite(curNum) && curNum > 0) {
        const converted = nextUnit === 'ps'
          ? Math.round(curNum * 1.01387 * 10) / 10
          : Math.round((curNum / 1.01387) * 10) / 10;
        state.spec = converted;
        specDraft = String(converted);
        el('specInput').value = specDraft;
      }
      state.evUnit = nextUnit;
      saveState(state);
      render();
    };
  }

  el('specInput').addEventListener('input', () => {
    specDraft = el('specInput').value.trim();
    const res = computeSplit({ ...state, spec: specDraft, date: dateDraft });
    if (res.valid) {
      state.spec = Number(specDraft);
      saveState(state);
    }
    render();
  });

  el('evSimulate').addEventListener('change', () => {
    state.evSimulate = el('evSimulate').checked;
    saveState(state);
    render();
  });

  el('transferDate').addEventListener('change', () => {
    dateDraft = el('transferDate').value.trim();
    const res = computeSplit({ ...state, spec: specDraft, date: dateDraft });
    if (res.valid) {
      state.date = dateDraft;
      saveState(state);
    }
    render();
  });

  el('todayBtn').onclick = () => {
    dateDraft = todayISO();
    el('transferDate').value = dateDraft;
    const res = computeSplit({ ...state, spec: specDraft, date: dateDraft });
    if (res.valid) {
      state.date = dateDraft;
      saveState(state);
    }
    render();
  };

  for (const btn of document.querySelectorAll('[data-rule]')) {
    btn.onclick = () => {
      const nextRule = btn.dataset.rule;
      if (state.rule === nextRule) return;
      state.rule = nextRule;
      saveState(state);
      render();
    };
  }

  el('copyResult').onclick = async () => {
    const t = messages[currentLangCode()];
    const text = buildShareSummary();
    if (!text) return;
    const ok = await copyText(text);
    showToast(ok ? t.copiedToast : t.copyFailedToast);
  };

  el('shareResult').onclick = async () => {
    const t = messages[currentLangCode()];
    const summary = buildShareSummary();
    if (!summary) return;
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
    const prevSpecDraft = specDraft;
    const prevDateDraft = dateDraft;
    state = defaultState();
    specDraft = String(state.spec);
    dateDraft = state.date;
    el('specInput').value = specDraft;
    el('transferDate').value = dateDraft;
    saveState(state);
    render();
    showToast(t.resetToast, 4000, t.undoBtn, () => {
      state = prev;
      specDraft = prevSpecDraft;
      dateDraft = prevDateDraft;
      el('specInput').value = specDraft;
      el('transferDate').value = dateDraft;
      saveState(state);
      render();
    });
  };

  window.addEventListener('hashchange', () => {
    const fromHash = parseHashParams();
    if (fromHash) {
      state = { ...state, ...fromHash };
      if (state.type === 'moto' && state.fuel === 'diesel') state.fuel = 'gasoline';
      specDraft = String(state.spec);
      dateDraft = state.date;
      el('specInput').value = specDraft;
      el('transferDate').value = dateDraft;
      saveState(state);
      render();
    }
  });

  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (event.key === '?' && !typing && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  });

  window.addEventListener('error', () => {
    showToast('Unexpected error — reload or reset if needed.', 3000);
  });
  window.addEventListener('unhandledrejection', () => {
    showToast('Unexpected error — reload or reset if needed.', 3000);
  });

  translate();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LAW_META, computeSplit, computeTaxes, isLeapYear, parseISODate };
}
