const assert=require('node:assert/strict');
const {K,store,getEl}=require('./chat-fixture')({},true);
(async()=>{
 await K.basla();
 const bot=(content,id)=>K.botCevabiIsle({sender:'throwmadeni',content,id});
 const sure=()=>K.varsayilanCooldown('kaz');
 bot('⛏️ @Trxae zaten Elmas Kazma kullanıyorsun');
 assert.equal(sure(),14);
 bot('🪵 @Trxae Meşe Sap için bakiye yetersiz.');
 assert.equal(sure(),14);
 bot('🪵 @Trxae Meşe Sap satın aldın.','sap');
 assert.equal(sure(),10);
 const ilk=K.O().bakkal.sapBitis;
 bot('🪵 @Trxae Meşe Sap satın aldın.','sap');
 assert.equal(K.O().bakkal.sapBitis,ilk);
 bot('🥤 @Trxae Enerji İçeceği satın aldın!','enerji');
 assert.equal(sure(),5);
 for(const n of [6,7,5]){
   store['kaz.sinir.trxae']=String(n);
   assert.equal(sure(),n);
 }
 bot('🪵 @Trxae Meşe Sap satın aldın.','sap2');
 assert.equal(K.O().bakkal.sapBitis,ilk+1800000);
 store['kaz.sap.trxae']=Date.now()-1;
 assert.equal(sure(),7);
 store['kaz.enerji.trxae']=Date.now()-1;
 assert.equal(sure(),14);
 console.log('Sap OK');
})().catch(e=>{console.error(e);process.exit(1)});
