const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const els = new Map();
function makeEl(id) {
  const attrs = {};
  return {
    id, hidden: false, value: '', textContent: '', innerHTML: '', className: '', title: '', checked: true,
    children: [], style: { setProperty() {}, removeProperty() {} },
    classList: {
      set: new Set(),
      toggle(c, f) { const on = f === undefined ? !this.set.has(c) : !!f; on ? this.set.add(c) : this.set.delete(c); },
      add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); },
      contains(c) { return this.set.has(c); },
    },
    addEventListener(ev, fn) { this['on_' + ev] = fn; },
    appendChild(c) { this.children.push(c); },
    insertAdjacentHTML() {}, remove() {}, select() {}, focus() {}, closest() { return null; },
    setAttribute(k, v) { attrs[k] = String(v); }, getAttribute(k) { return attrs[k] ?? null; }, removeAttribute(k) { delete attrs[k]; },
    querySelector(s) { return getEl(id + '::' + s); }, querySelectorAll() { return []; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 376, height: 600, right: 376, bottom: 600 }; },
  };
}
const getEl = sel => { if (!els.has(sel)) els.set(sel, makeEl(sel)); return els.get(sel); };
const store = {};
const sent = [];
const sentTimes = [];
let logoutCalled = 0;

const sandbox = {
  window: { addEventListener() {}, removeEventListener() {}, scrollTo() {}, isSecureContext: false, innerWidth: 1280, innerHeight: 720, open: () => ({ closed: false, focus() {} }) },
  document: {
    hidden: false,
    documentElement: { style: { setProperty() {}, removeProperty() {} } },
    body: { classList: makeEl('body').classList, style: {}, appendChild() {}, remove() {} },
    querySelector: getEl, querySelectorAll: () => [],
    createElement: t => makeEl(t),
    execCommand: () => true,
    addEventListener() {},
  },
  location: { protocol: 'https:', pathname: '/', search: '', hash: '#maden', href: 'https://kazmadenibedava.pages.dev/' },
  history: { replaceState() {} },
  matchMedia: () => ({ matches: false }),
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
  navigator: {},
  fetch: async (url, opts) => {
    if (url === '/api/config') return { ok: true, status: 200, json: async () => ({ oauthEnabled: true, kanallar: ['pressthrow', 'sh1lds'] }) };
    if (url === '/api/me') return { ok: true, status: 200, json: async () => ({ loggedIn: true, oauthEnabled: true, user: { id: 1, name: 'Trxae' } }) };
    if (url === '/api/chat') {
      const b = JSON.parse(opts.body);
      sent.push(b.content);
      sentTimes.push(Date.now());
      return { ok: true, status: 200, json: async () => ({ ok: true, channel: b.channel, content: b.content }) };
    }
    if (url === '/api/logout') {
      logoutCalled++;
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  },
  setTimeout, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  requestAnimationFrame: cb => cb(), cancelAnimationFrame: () => {},
  console, URLSearchParams, encodeURIComponent, Date, Math, Object, Map, Set, Array, String, Number, Boolean, JSON, Promise, RegExp, Error,
};
sandbox.window.document = sandbox.document;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('public/assets/veri.js', 'utf8'), sandbox);
sandbox.KAZI_VERI = sandbox.window.KAZI_VERI;
vm.runInContext(fs.readFileSync('public/assets/cekirdek.js', 'utf8'), sandbox);
const K = sandbox.window.K;
store['kaz.surum.1'] = 'beta';
vm.runInContext(fs.readFileSync('public/assets/surum.js', 'utf8'), sandbox);
let reloads = 0;
sandbox.location.reload = () => reloads++;

(async () => {
  await K.basla();

  // 1) Switch to sh1lds (0s slow mode -> 350ms spacing) to test fast FIFO queue ordering + dedupe
  K.sohbetAyar.kanal = 'sh1lds';
  const p1 = K.komut('!kaz');
  const pDup = K.komut('!kaz'); // duplicate should be ignored while queued
  const p2 = K.komut('!bakiye');
  assert.equal(getEl('#kuyrukSayac').hidden, false);
  K.sohbetAyarAc();
  const select = getEl('#perdeIc::#ayarSurum');
  select.value = 'v17';
  select.onchange();
  const save = getEl('#perdeIc::#ayarKaydet');
  save.onclick();
  assert.equal(reloads, 0);
  assert.equal(store['kaz.surum.1'], 'beta');
  assert.equal(await pDup, null, 'Duplicate queued command must be rejected');
  await Promise.all([p1, p2]);
  assert.deepEqual(sent, ['!kaz', '!bakiye']);
  assert.ok(sentTimes[1] - sentTimes[0] >= 280, `Expected spacing >=280ms, got ${sentTimes[1] - sentTimes[0]}ms`);

  assert.equal(getEl('#kuyrukSayac').hidden, true);
  getEl('#perdeIc::#ayarKanal').value = 'sh1lds';
  save.onclick();
  assert.equal(reloads, 1);
  assert.equal(store['kaz.surum.1'], 'v17');
  // 2) Clicking #cikis opens confirmation modal instead of logging out immediately
  getEl('#cikis').onclick();
  assert.equal(logoutCalled, 0, 'Must NOT call /api/logout before confirmation');
  assert.equal(getEl('#perde').hidden, false, 'Expected confirmation modal visible');
  assert.ok(getEl('#perdeIc').innerHTML.includes('Çıkış yapılsın mı?'));

  const modal = getEl('#perde');
  modal.onclick({target: {closest: s => s === '[data-kapat]'}});
  assert.equal(modal.hidden, true);
  assert.equal(logoutCalled, 0);
  K.sohbetAyar.kanal = 'pressthrow';
  const first = K.komut('!kaz');
  const second = K.komut('!üret');
  assert.equal(await K.komut('!üret'), null);
  await Promise.all([first, second]);
  assert.deepEqual(sent.slice(2), ['!kaz','!üret']);
  console.log('Slow mode ms',sentTimes[3]-sentTimes[2]);
  assert.ok(sentTimes[3]-sentTimes[2] >= 3250);
  const pending = K.komut('!bakiye');
  getEl('#cikis').onclick();
  // Confirming logout calls /api/logout
  getEl('#perdeIc::#cikisEvet').on_click();
  await new Promise(r => setTimeout(r, 20));
  assert.equal(logoutCalled, 1, 'Expected /api/logout after confirming');

  assert.equal(await pending, null);
  assert.equal(sent.length, 4);
  console.log('ALL v16 QUEUE & LOGOUT CONFIRM TESTS PASSED');
})().catch(e => { console.error(e); process.exit(1); });
