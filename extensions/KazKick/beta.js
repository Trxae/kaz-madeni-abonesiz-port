chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || msg.tip !== 'koleksiyon') return;
  const el = document.getElementById('emotePanel');
  if (!el) return reply({error:'Beta sayfasını yenile.'});
  el.dataset.aktar = JSON.stringify(msg.items);
  el.dispatchEvent(new Event('kaz-aktar'));
  const count = Number(el.dataset.aktarmaSayisi);
  delete el.dataset.aktar;
  delete el.dataset.aktarmaSayisi;
  reply(count ? {count} : {error:'Beta’da giriş yap ve sayfayı yenile.'});
});
