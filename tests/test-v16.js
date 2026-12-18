const assert = require('node:assert/strict');
const {K, getEl, sent, sentTimes, state, store} = require('./chat-fixture')();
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
  assert.equal(state.reloads, 0);
  assert.equal(store['kaz.surum.1'], 'beta');
  assert.equal(await pDup, null, 'Duplicate queued command must be rejected');
  await Promise.all([p1, p2]);
  assert.deepEqual(sent, ['!kaz', '!bakiye']);
  assert.ok(sentTimes[1] - sentTimes[0] >= 280, `Expected spacing >=280ms, got ${sentTimes[1] - sentTimes[0]}ms`);

  assert.equal(getEl('#kuyrukSayac').hidden, true);
  getEl('#perdeIc::#ayarKanal').value = 'sh1lds';
  save.onclick();
  assert.equal(state.reloads, 1);
  assert.equal(store['kaz.surum.1'], 'v17');
  // 2) Clicking #cikis opens confirmation modal instead of logging out immediately
  getEl('#cikis').onclick();
  assert.equal(state.logoutCalled, 0, 'Must NOT call /api/logout before confirmation');
  assert.equal(getEl('#perde').hidden, false, 'Expected confirmation modal visible');
  assert.ok(getEl('#perdeIc').innerHTML.includes('Çıkış yapılsın mı?'));

  const modal = getEl('#perde');
  modal.onclick({target: {closest: s => s === '[data-kapat]'}});
  assert.equal(modal.hidden, true);
  assert.equal(state.logoutCalled, 0);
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
  assert.equal(state.logoutCalled, 1, 'Expected /api/logout after confirming');

  assert.equal(await pending, null);
  assert.equal(sent.length, 4);
  console.log('ALL v16 QUEUE & LOGOUT CONFIRM TESTS PASSED');
})().catch(e => { console.error(e); process.exit(1); });
