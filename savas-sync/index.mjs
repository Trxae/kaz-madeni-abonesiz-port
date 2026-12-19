import { hazirla } from '../functions/_lib/savas.js';

const kanal='pressthrow', channel=8670904, periyot=180000;
const sql=`INSERT INTO savas_kontrol(kanal,son,zaman,durum,sayfa,mesaj,kayit) VALUES(?,?,?,?,?,?,?)
 ON CONFLICT(kanal) DO UPDATE SET son=max(son,excluded.son),zaman=excluded.zaman,
 durum=excluded.durum,sayfa=excluded.sayfa,mesaj=excluded.mesaj,kayit=excluded.kayit
 WHERE excluded.zaman>zaman`;

export async function tara(db,simdi,iste=fetch){
 let once;
 let sayfa=0,mesaj=0,asama='yayin';
 const yazilar=[];
 const durum=async (ad,son=once?.son||0,ekle=false)=>{
   const rapor=db.prepare(sql).bind(kanal,son,simdi,ad,sayfa,mesaj,ekle?yazilar.length:0);
   if(!ekle && once?.durum===ad && simdi-once.zaman<3600000)return ad;
   await db.batch(ekle?[...yazilar,rapor]:[rapor]);
   return ad;
 };
 async function oku(url){
   const r=await iste(url,{headers:{Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(6000)});
   if(!r.ok)throw Error(asama+'-'+r.status);
   return r.json();
 }
 try{
   const bilgi=await oku('https://kick.com/api/v2/channels/'+kanal);
   if(bilgi.id!==channel||bilgi.slug!==kanal||bilgi.user_id!==9425269)return 'kanal-hatasi';
   if(bilgi.livestream===null||bilgi.livestream?.end_time||bilgi.livestream?.is_live===false)return 'kapali';
   if(!bilgi.livestream?.id||bilgi.livestream.is_live!==true)return 'belirsiz';
   once=await db.prepare('SELECT * FROM savas_kontrol WHERE kanal=?').bind(kanal).first();
   if(once && simdi<=once.zaman)return 'eski';
   const baslangic=Date.parse(String(bilgi.livestream.start_time).replace(' ','T')+'Z');
   const alt=Math.max(Number.isFinite(baslangic)?baslangic:0,(once?.son||simdi-periyot)-5000,simdi-1800000);
   let cursor=simdi*1000, tamam=false;
   const aday=new Map();
   asama='sohbet';
   while(sayfa<24){
     sayfa++;
     const {data}=await oku('https://kick.com/api/v2/channels/'+channel+'/messages?cursor='+cursor);
     if(!Array.isArray(data?.messages))return durum('bicim');
     if(!data.messages.length){tamam=true;break}
     for(const m of data.messages){
       const ts=Date.parse(m.created_at);
       if(!Number.isFinite(ts)||Number(m.chat_id)!==channel)return durum('gecersiz');
       if(ts<alt){tamam=true;continue}
       if(ts>simdi)continue;
       mesaj++;
       if(m.sender?.username?.toLowerCase()==='throwmadeni'&&m.id)aday.set(m.id,m);
     }
     const yeni=Number(data.cursor);
     if(tamam||yeni<=alt*1000||data.cursor==null){tamam=true;break}
     if(!Number.isSafeInteger(yeni)||yeni>=cursor)return durum('imlec');
     cursor=yeni;
   }
   for(const m of aday.values())yazilar.push(...hazirla(db,kanal,m));
   // D1 sorguları ve HTTP istekleri tek çalışmanın sınırını aşmasın.
   if(yazilar.length+sayfa>44)return durum('yogun');
   return durum(tamam?'tam':'kismi',simdi,true);
 }catch(e){
   const hata=/^(yayin|sohbet)-\d{3}$/.test(e.message)?e.message:asama+'-hata';
   return asama==='yayin'?hata:durum(hata);
 }
}

export default {
 async scheduled(event,env){
   const sonuc=await tara(env.KAZ_SAVAS,event.scheduledTime);
   console.log('Savaş takibi',sonuc);
 }
};
