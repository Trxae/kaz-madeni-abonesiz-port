import {kanalOk} from '../_lib/savas.js';
import {getValidSession} from '../_lib/kick.js';
const cevap=(d,status=200,cookie)=>Response.json(d,{status,headers:{'Cache-Control':'private, no-store',...(cookie?{'Set-Cookie':cookie}:{})}});
export async function onRequestGet({request,env}){
 if(new URL(request.url).searchParams.get("v")!=="5")return cevap({},409);
 const k=new URL(request.url).searchParams.get('kanal');
 if(!kanalOk(k))return cevap({},400);
 const db=env.KAZ_SAVAS;
 const [iller,son,gozlem,takip]=await db.batch([
  db.prepare(`WITH RECURSIVE iller(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM iller WHERE n<175)
  SELECT il,ad,ts FROM iller JOIN dunya_olay ON dunya_olay.rowid=(SELECT o.rowid FROM dunya_olay o
  WHERE o.kanal=? AND o.il=iller.n AND o.tur='il' ORDER BY o.ts DESC LIMIT 1)`).bind(k),
  db.prepare("SELECT il,ad,ts,tur,bitis,kaynak,ganimet FROM dunya_olay WHERE kanal=? AND tur!='il' AND ts>? ORDER BY ts DESC LIMIT 60").bind(k,Date.now()-86400000),
  db.prepare("SELECT il,ad,tur,ts FROM (SELECT il,ad,tur,ts,row_number() OVER(PARTITION BY il,tur ORDER BY ts DESC) n FROM dunya_gozlem WHERE kanal=? AND ts>?) WHERE n=1").bind(k,Date.now()-86400000),
  db.prepare("SELECT ts,veri FROM dunya_son WHERE kanal=?").bind(k)
 ]);
 return cevap({takip:takip.results.map(x=>({...JSON.parse(x.veri),ts:x.ts})),iller:iller.results,son:son.results,gozlem:gozlem.results});
}
export async function onRequestPost({request,env,data}){
 if(new URL(request.url).searchParams.get("v")!=="5")return cevap({},409);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return cevap({},403);
 if(!request.headers.get('Content-Type')?.startsWith('application/json')||Number(request.headers.get('Content-Length')||999)>512)return cevap({},400);
 const {session,setCookie}=data?.durum?.auth??await getValidSession(request,env);
 if(!session?.u?.id)return cevap({},401);
 const {kanal,il,ad,tur}=await request.json().catch(()=>null)||{};
 if(!kanalOk(kanal)||!Number.isInteger(il)||il<1||il>175||!['il','savas','son'].includes(tur)||
    (tur==='il'&&(typeof ad!=='string'||!/^[-\w]{1,32}$/.test(ad))))return cevap({},400,setCookie);
 const kisi=String(session.u.id),ts=Date.now(),db=env.KAZ_SAVAS;
 const [r]=await db.batch([
 db.prepare(`INSERT INTO dunya_gozlem(kanal,il,tur,ad,kisi,ts)
 SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM dunya_gozlem WHERE kisi=? AND ts>?)
 ON CONFLICT(kanal,il,tur,kisi) DO UPDATE SET ad=excluded.ad,ts=excluded.ts`).bind(kanal,il,tur,tur==='il'?ad:null,kisi,ts,kisi,ts-15000),
 db.prepare('DELETE FROM dunya_gozlem WHERE ts<?').bind(ts-86400000)]);
 return cevap({ok:!!r.meta.changes},r.meta.changes?200:429,setCookie);
}
