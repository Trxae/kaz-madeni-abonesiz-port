const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

module.exports = function chatFixture(overrides = {}, beta21 = false) {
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
const state = {logoutCalled:0, reloads:0};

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
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
  navigator: {},
  fetch: async (url, opts) => {
    if (url === '/api/config') return { ok: true, status: 200, json: async () => ({ oauthEnabled: true, kanallar: ['pressthrow', 'sh1lds'] }) };
    if (url === '/api/me') return { ok: true, status: 200, json: async () => ({ loggedIn: true, oauthEnabled: true, kanallar:['pressthrow','sh1lds'], user: { id: 1, name: 'Trxae' } }) };
    if (url === '/api/chat') {
      const b = JSON.parse(opts.body);
      state.lastBody=b;
      sent.push(b.content);
      sentTimes.push(Date.now());
      return { ok: true, status: 200, json: async () => ({ ok: true, channel: b.channel, content: b.content }) };
    }
    if (url === '/api/logout') {
      state.logoutCalled++;
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  },
  setTimeout, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  requestAnimationFrame: cb => cb(), cancelAnimationFrame: () => {},
  console, URLSearchParams, encodeURIComponent, Date, Math, Object, Map, Set, Array, String, Number, Boolean, JSON, Promise, RegExp, Error,
};
Object.assign(sandbox, overrides);
sandbox.window.document = sandbox.document;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('public/assets/veri.js', 'utf8'), sandbox);
sandbox.KAZI_VERI = sandbox.window.KAZI_VERI;
if (beta21) {
  sandbox.structuredClone = structuredClone;
  vm.runInContext(fs.readFileSync('public/beta21/rapor.js', 'utf8'), sandbox);
}
vm.runInContext(fs.readFileSync(beta21==='v22'?'public/v22-assets/takip22.js':beta21===22?'public/beta-assets/takip22.js':'public/'+(beta21?'beta21':'beta-assets')+'/ciftlik-takip.js', 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(beta21==='v22'?'public/v22-assets/cekirdek.js':'public/beta-assets/cekirdek.js', 'utf8'), sandbox);
const K = sandbox.window.K;
store['kaz.surum.1'] = beta21==='v22'?'v22':beta21 && beta21!==22?'v21':'beta';
vm.runInContext(fs.readFileSync('public/assets/surum.js', 'utf8'), sandbox);

sandbox.location.reload = () => state.reloads++;


return {K, getEl, sent, sentTimes, state, store, sandbox};
};
