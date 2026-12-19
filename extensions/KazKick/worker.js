chrome.action.onClicked.addListener(async tab => {
  if (!/^https:\/\/(www\.)?kick\.com\//.test(tab.url || '')) return;
  await chrome.scripting.executeScript({target:{tabId:tab.id}, files:['kick.js']});
});
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !/^https:\/\/(www\.)?kick\.com\//.test(sender.url || '') ||
      msg.tip !== 'koleksiyon' || !Array.isArray(msg.items)) return;
  (async () => {
    const tabs = await chrome.tabs.query({url:['https://kazmadenibedava.pages.dev/beta*','https://kazmadenibedava.pages.dev/v19*']});
    if (tabs.length !== 1) return reply({error:'Tek bir Kaz Madeni Beta sekmesi açık tut. Kurulumdan sonra Beta’yı yenile.'});
    const result = await chrome.tabs.sendMessage(tabs[0].id, msg);
    reply(result);
  })().catch(()=>reply({error:'Beta sekmesini yenile ve tekrar dene.'}));
  return true;
});
