import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage, matchLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) TW region-restricted UI supports zh-TW + en with complete labels and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'zh-TW']);
  const baseKeys = Object.keys(messages.en);
  const placeholders = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of baseKeys) {
      assert.ok(t[field]?.trim(), lang + ' ' + field);
      assert.equal(placeholders(t[field]), placeholders(messages.en[field]), lang + ' placeholder ' + field);
    }
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(t[field], lang + ' missing HTML data-text ' + field);
    }
  }
  assert.equal(detectLanguage(['pl-PL', 'zh-TW']), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'en');
  assert.equal(detectLanguage(['zh-CN']), 'en');
  assert.equal(detectLanguage(['zh-HK']), 'zh-TW');
  assert.equal(detectLanguage(['zh-MO']), 'zh-TW');
  assert.equal(detectLanguage(['zh-Hant-CN']), 'zh-TW');
  assert.equal(matchLanguage('zh_TW'), 'zh-TW');
  assert.equal(detectLanguage([], 'zh-TW'), 'zh-TW');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '')
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps" aria-label="[^"]*">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages['zh-TW'].checkUpdate, '檢查更新並安裝');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages['zh-TW'].fixedVersion, /即使連網也不會自動更新/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates in installed mode', async () => {
  let checks = 0, reloads = 0;
  const hint = { dataset: { text: 'browserUpdates' } };
  const elements = {
    update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} }
  };
  const document = {
    documentElement: { lang: 'en' }, visibilityState: 'visible',
    getElementById: id => elements[id],
    querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
  };
  const active = {
    postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    }
  };
  const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
  runInNewContext(read('site.js'), {
    document, navigator, messages, RELEASE: 'v009',
    matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
    location: { protocol: 'https:', search: '', reload: () => reloads++ }
  });
  assert.equal(hint.dataset.text, 'updates');
  assert.equal(hint.textContent, messages.en.updates);
  assert.equal(checks, 0);
  await elements.update.onclick();
  assert.equal(checks, 1);
  assert.equal(reloads, 1);
  assert.equal(elements.updateStatus.textContent, messages.en.updated);
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'tw-car-tax');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=ja'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/tw-car-tax/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/tw-car-tax/');
    assert.equal(u.searchParams.get('t'), 'tw-car-tax');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///tw-car-tax/index.html', 'http://localhost/tw-car-tax/',
    'https://example.org/tw-car-tax/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:tw-car-tax:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('Taiwan vehicle tax brackets and daily pro-ration accuracy', () => {
  const req = createRequire(import.meta.url);
  const CalculatorKit = req('../calc-kit.js');
  const CalculatorDescriptor = req('../calc-descriptor.js');
  const pureCalcCode = read('app.js').split("const fmtInt =")[0];
  const sandbox = {
    CalculatorKit,
    CalculatorDescriptor,
    document: {
      getElementById: () => ({}),
      querySelector: () => ({})
    },
    location: { hash: '' },
    localStorage: { getItem: () => null, setItem() {} },
    URLSearchParams
  };
  runInNewContext(pureCalcCode + '\n;this.__taxApi = { LAW_META, computeSplit, computeTaxes, isLeapYear, parseISODate };', sandbox);
  const { LAW_META, computeSplit, isLeapYear } = sandbox.__taxApi;

  assert.equal(LAW_META.region, 'TW');
  assert.equal(LAW_META.reviewDue, CalculatorDescriptor.LAW_META.reviewDue);
  assert.equal(LAW_META.effectiveFrom, CalculatorDescriptor.LAW_META.effectiveFrom);
  assert.equal(LAW_META.taxYear, CalculatorDescriptor.LAW_META.taxYear);
  assert.equal(isLeapYear(2026), false);
  assert.equal(isLeapYear(2028), true);
  assert.equal(isLeapYear(2100), false);
  assert.equal(isLeapYear(2000), true);

  // Invalid spec and out-of-window date must retract calculations
  assert.equal(computeSplit({ type: 'car', fuel: 'gasoline', spec: '0', evUnit: 'hp', evSimulate: false, date: '2026-09-01', rule: 'buyer' }).valid, false);
  assert.equal(computeSplit({ type: 'car', fuel: 'gasoline', spec: '-100', evUnit: 'hp', evSimulate: false, date: '2026-09-01', rule: 'buyer' }).valid, false);
  assert.equal(computeSplit({ type: 'car', fuel: 'gasoline', spec: '1800', evUnit: 'hp', evSimulate: false, date: '2025-12-31', rule: 'buyer' }).valid, false);
  assert.equal(computeSplit({ type: 'car', fuel: 'gasoline', spec: '1800', evUnit: 'hp', evSimulate: false, date: '2031-01-01', rule: 'buyer' }).valid, false);

  // 1800cc private car gasoline on 2026-09-01 (122 remaining days of 365)
  const car1800 = computeSplit({
    type: 'car', fuel: 'gasoline', spec: 1800, evUnit: 'hp', evSimulate: false, date: '2026-09-01', rule: 'buyer'
  });
  assert.equal(car1800.annualLicense, 7120);
  assert.equal(car1800.annualFuel, 4800);
  assert.equal(car1800.annualTotal, 11920);
  assert.equal(car1800.totalDays, 365);
  assert.equal(car1800.buyerDays, 122);
  assert.equal(car1800.sellerDays, 243);
  assert.equal(car1800.buyerTotal + car1800.sellerTotal, car1800.annualTotal);

  // 2000cc private car gasoline on 2026-09-01
  const car2000 = computeSplit({
    type: 'car', fuel: 'gasoline', spec: 2000, evUnit: 'hp', evSimulate: false, date: '2026-09-01', rule: 'buyer'
  });
  assert.equal(car2000.annualLicense, 11230);
  assert.equal(car2000.annualFuel, 6180);
  assert.equal(car2000.buyerTotal + car2000.sellerTotal, 17410);

  // Leap year 2028-02-29: buyer owns day vs seller owns day
  const leapBuyer = computeSplit({
    type: 'car', fuel: 'diesel', spec: 2000, evUnit: 'hp', evSimulate: false, date: '2028-02-29', rule: 'buyer'
  });
  assert.equal(leapBuyer.totalDays, 366);
  assert.equal(leapBuyer.sellerDays, 59);
  assert.equal(leapBuyer.buyerDays, 307);
  assert.equal(leapBuyer.annualFuel, 3708);

  const leapSeller = computeSplit({
    type: 'car', fuel: 'diesel', spec: 2000, evUnit: 'hp', evSimulate: false, date: '2028-02-29', rule: 'seller'
  });
  assert.equal(leapSeller.sellerDays, 60);
  assert.equal(leapSeller.buyerDays, 306);

  // Scooters & heavy motorcycles
  const moto125 = computeSplit({
    type: 'moto', fuel: 'gasoline', spec: 125, evUnit: 'hp', evSimulate: false, date: '2026-07-01', rule: 'buyer'
  });
  assert.equal(moto125.annualLicense, 0);
  assert.equal(moto125.annualFuel, 450);

  const moto250 = computeSplit({
    type: 'moto', fuel: 'gasoline', spec: 250, evUnit: 'hp', evSimulate: false, date: '2026-07-01', rule: 'buyer'
  });
  assert.equal(moto250.annualLicense, 800);
  assert.equal(moto250.annualFuel, 600);

  const moto550 = computeSplit({
    type: 'moto', fuel: 'gasoline', spec: 550, evUnit: 'hp', evSimulate: false, date: '2026-07-01', rule: 'buyer'
  });
  assert.equal(moto550.annualLicense, 2160);
  assert.equal(moto550.annualFuel, 1200);

  // Private truck 2400cc diesel
  const truck2400 = computeSplit({
    type: 'truck', fuel: 'diesel', spec: 2400, evUnit: 'hp', evSimulate: false, date: '2026-07-01', rule: 'buyer'
  });
  assert.equal(truck2400.annualLicense, 3600);
  assert.equal(truck2400.annualFuel, 4626);

  // EV car & EV moto (exempt by default, statutory HP/PS reference available)
  const evCar = computeSplit({
    type: 'car', fuel: 'ev', spec: 204, evUnit: 'hp', evSimulate: false, date: '2026-09-01', rule: 'buyer'
  });
  assert.equal(evCar.annualLicense, 0);
  assert.equal(evCar.annualFuel, 0);
  assert.equal(evCar.statutoryLicense, 11230);

  const evCarSim = computeSplit({
    type: 'car', fuel: 'ev', spec: 206.8, evUnit: 'ps', evSimulate: true, date: '2026-09-01', rule: 'buyer'
  });
  assert.equal(evCarSim.annualLicense, 11230);
  assert.equal(evCarSim.buyerTotal + evCarSim.sellerTotal, 11230);

  const evMoto = computeSplit({
    type: 'moto', fuel: 'ev', spec: 25, evUnit: 'hp', evSimulate: true, date: '2026-09-01', rule: 'buyer'
  });
  assert.equal(evMoto.statutoryLicense, 800);
  assert.equal(evMoto.annualLicense, 800);
});
