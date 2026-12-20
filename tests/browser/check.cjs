// npm ci in tests/browser, then node tests/browser/check.cjs from the repository root.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
try{
for(const width of [1440,390]){
const c=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'}),posts=[],errors=[];
let ws,syncCount=0;await c.routeWebSocket(/.*/,w=>{if(w.url().includes('chat-ws'))ws=w});
await c.route('**/*',r=>{
const req=r.request(),u=new URL(req.url()),p=u.pathname;
if(u.hostname==='files.kick.com')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"/>'});if(u.origin!=='https://offline.test')return r.abort();
if(p.startsWith('/api/')){
if(p==='/api/savas')syncCount++;
if(req.method()!=='GET')posts.push([p,req.postData()]);
return r.fulfill({json:p==='/api/me'?{loggedIn:true,oauthEnabled:true,user:{name:'Trxae',id:999},kanallar:['pressthrow']}:p==='/api/savas'?{iller:[],son:[],gozlem:[],takip:[{id:'u160',il:160,ad:'Trxae',guc:16575,ts:Date.now()-30000}]}:{ok:true,live:true,emotes:[]}})
}
const f=path.resolve('public',p==='/beta-v22'?'beta-v22.html':p.slice(1));
if(f.startsWith(path.resolve('public')+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f})
return r.fulfill({status:404,body:''})
})
await c.addInitScript(()=>delete window.SharedWorker);await c.addInitScript(()=>window===top&&localStorage.setItem('kaz.surum.1','beta'));
const t=await c.newPage();t.setDefaultTimeout(1600);t.on('pageerror',e=>{errors.push(e.stack.slice(0,240));console.log('ERR',errors.at(-1))})
await t.goto('https://offline.test/beta-v22#maden',{waitUntil:'domcontentloaded'});await t.waitForTimeout(450)
const loc=s=>t.locator(s).first(),click=s=>loc(s).click(),body=()=>loc('body').innerText();
console.log(width)
const go=async n=>{if(width<600)await click('#menuBtn');await click('a[data-s="'+n+'"]');await t.waitForTimeout(120)}
const check=async(name,f)=>{try{await f()}catch(e){errors.push(name);console.log('FAIL',name,e.message.slice(0,420))}}
for(const n of await t.locator('a[data-s]').evaluateAll(a=>a.map(x=>x.dataset.s)))await check(n,async()=>{
await go(n)
const info=await t.evaluate(()=>{const s=document.querySelector('#sahne');return [s.innerText.slice(0,21).replaceAll('\n',' '),document.documentElement.scrollWidth,s.scrollWidth-s.clientWidth]})
assert.ok(info[0]&&info[1]<=width&&!info[2],n+JSON.stringify(info));assert.equal(new URL(t.url()).hash,'#'+n)
if(n==='savas'){
await loc('#svCanvas svg').waitFor()
assert.equal(await t.locator('#svCanvas [data-il]').count(),175)
assert.match(await loc('#svMeta').innerText(),/16.575/)
await click('#svZoom')
const map=loc('#svCanvas svg'),box=await map.boundingBox()
await t.mouse.move(box.x+box.width/2,box.y+box.height/2)
await t.mouse.wheel(0,-100);await t.waitForTimeout(180)
const vb=await map.getAttribute('viewBox')
assert.ok(Number(vb.split(' ')[2])<540)
await t.mouse.down();await t.mouse.move(box.x+box.width*.4,box.y+box.height*.45,{steps:5});await t.mouse.up()
assert.notEqual(await map.getAttribute('viewBox'),vb)
assert.equal(await loc('#svIl').inputValue(),'160')
await click('#svReset')
assert.equal(await map.getAttribute('viewBox'),'0 0 1080 450')
await loc('#svIs').selectOption('ad')
await loc('#svYeni').fill('Kartal Yuvası')
assert.ok((await loc('#svBilgi').innerText()).includes('!iladı 160 Kartal Yuvası'))
await loc('#svIs').selectOption('renk');await loc('#svRenk').selectOption('mavi')
assert.ok((await loc('#svBilgi').innerText()).includes('!renk mavi'))
await loc('#svIs').selectOption('kalkan')
await click('#svOnay');assert.match(await loc('#perdeIc').innerText(),/!kalkan 160/);await click('#perdeIc [data-kapat]:visible')
await loc('#svIs').selectOption('birak')
await click('#svOnay');assert.ok((await loc('#perdeIc').innerText()).includes('!ilbırak 160'));await click('#perdeIc [data-kapat]:visible')
await loc('#svAra').fill('Bulgaristan')
await loc('#svIs').selectOption('emir')
await loc('#svGrup').selectOption('hava');await loc('#svEmir').selectOption('savunma')
assert.match(await loc('#svBilgi').innerText(),/!emir 23 hava savunma/)
await loc('#svIs').selectOption('takviye');await loc('#svKaynak').selectOption('160')
assert.match(await loc('#svBilgi').innerText(),/!takviye 23 160/)
await loc('#svIs').selectOption('destek');await loc('#svKaynak').selectOption('160')
assert.match(await loc('#svBilgi').innerText(),/!destek 23 160/)
await loc('#svIs').selectOption('saldir');await loc('#svKaynak').selectOption('160')
if(!(await loc('#svBilgi').innerText()).includes('!saldır 23 160'))throw Error('route')
await click('#svOnay');await click('[data-kapat]:visible')
for(const [i,content] of ['Kaynak: Türkiye · Hedef: Bulgaristan · Savaş başladı · 20 dk','Kaynak: Fransa · Hedef: Bulgaristan · Destek gönderildi'].entries())
  ws.send(JSON.stringify({type:'msg',content,sender:'throwmadeni',id:'war'+i,createdAt:new Date().toISOString()}))
await loc('.svArena9').waitFor()
assert.equal(await t.locator('.b5Canli').count(),1)
assert.equal(await t.locator('.svDestek9').count(),1)
if(await loc('#svKapat').isVisible())await click('#svKapat')
}
})
await check('ayar',async()=>{await click('#sohbetAyarBtn');await loc('[placeholder="Ayarlarda ara"]').fill('animasyon');await click('#perdeIc [data-kapat]:visible')})
await go('maden');assert.ok(ws)
let mid=0;const send=(content,sender='throwmadeni')=>ws.send(JSON.stringify({type:'msg',content,sender,id:String(++mid),createdAt:new Date().toISOString()}))
if(ws){
for(let i=0;i<24;i++)send('deneme '+i+' [emote:1730835:emojiYes]','Tuna')
send('💰 @Trxae Nakit ₺414.365.376 · Banka ₺0 · Eşyalar ₺19.065.100 · Takım ₺270.795.107 · Toplam servet ₺704.225.583')
send('🧾 @Trxae saatte ₺25.000.000 vergi ödüyorsun (nakit + banka ₺404.183.725).')
send('⛏️ @Trxae DJI Mavic 4 Pro buldu! (Nadir, ₺114.000)')
send("👷 çiftlik · @Trxae, @Sh1lds'ın elemanısın · depoda 🥛 88 L, 🥚 10227, 🐣 25, 🧈 14 · !sütsat / !yumurtasat · eleman başı ₺300.000")
await t.waitForTimeout(400)
assert.deepEqual(await t.evaluate(()=>[K.O().nakit,K.O().banka,K.O().envanter?.[64],K.elemanMi(),K.mesajlar().filter(x=>!String(x.id).startsWith('war')).length,document.querySelectorAll('#tcMesajlar img').length]),[414365376,0,1,true,28,24])
}
if(await loc('#perde').isVisible()){await t.getByText('Sakla',{exact:true}).first().click()}
await check('chat',async()=>{if(width<600)await click('#telsizAc');await click('#emoteBtn');console.log('emoji',await loc('#emoteSekmeler').innerText());await click('#emoteKapaBtn');await click('#ara22');await loc('#sorgu22').fill('deneme')})
await check('card',async()=>{await click('#ara22');await t.locator('.tc-ad').filter({hasText:'Tuna'}).first().click();assert.equal(await t.locator('#perdeIc img').count(),24);console.log('card',(await loc('#perdeIc').innerText()).slice(0,37),await t.locator('#perdeIc img').count());await t.keyboard.press('Escape')})
if(await loc('#perde').isVisible())await t.getByText('Kapat',{exact:true}).first().click()
send("📦 @Swortyz1 @Sh1lds'ın deposunu sattı (₺65.598.000) → @Sh1lds +₺39.952.118 · 💼 üretenlere: @Swortyz1 +₺8.536.729, @Trxae +₺8.534.602 · Nakit ₺8.536.729 · Nakit ₺0")
send('⚽ 🥈 2. LİG MAÇ! Kurbağa Spor (güç 50) – Zümrüt FK (güç 54) · 45 sn tahmin açık: !tahmin 1 ya da !tahmin 2 · kazanırsa 1x + attığı her gol +0,5x!')
await t.waitForTimeout(750)
assert.ok(await loc('#macKart22').isVisible());for(const s of ['Güç 50','Güç 54','50M','Hepsi'])assert.ok((await loc('#macKart22').innerText()).includes(s));console.log('match',await loc('#macKart22').isVisible(),(await loc('#macKart22').innerText()).slice(0,150),'cash',await t.evaluate(()=>K.O().nakit))
await t.reload({waitUntil:'domcontentloaded'});await t.waitForTimeout(400);assert.deepEqual(await t.evaluate(()=>[K.mesajlar().length,K.O().envanter?.[64],K.O().nakit]),[20,1,422899978])
await go('savas');await loc('#svCanvas svg').waitFor()
assert.equal(syncCount,1);assert.match(await loc('#svMeta').innerText(),/16.575/)
assert.deepEqual(errors,[]);assert.deepEqual(posts,[])
let tries=0
await t.route('https://offline.test/api/chat',r=>{tries++;return r.abort('connectionfailed')})
await t.evaluate(()=>K.komut('!deneme'))
assert.match(await loc('#hata22').innerText(),/Teslim belirsiz/)
await t.evaluate(()=>K.komut('!deneme'))
assert.equal(tries,1)
if(width===1440){
 send('!deneme','Trxae')
 await loc('#hata22').waitFor({state:'hidden',timeout:1500})
}else{
 await loc('#hata22').waitFor({state:'hidden',timeout:9500})
}
assert.equal(tries,1);assert.deepEqual(errors,[]);assert.deepEqual(posts,[])
console.log('errors',errors.length,posts);await c.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
