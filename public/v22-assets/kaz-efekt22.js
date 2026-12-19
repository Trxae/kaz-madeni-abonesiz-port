(() => {
  const key='kaz.maden.efekt.22', modes=['klasik','hafif','tam'];
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const running=new Set(), previous=new WeakMap();
  let mode='tam',sound=false,audio;
  function restore(){
    try {
      const data=JSON.parse(localStorage.getItem(key));
      mode=modes.includes(data?.mode)?data.mode:'tam';
      sound=data?.sound===true;
    } catch {}
  }
  restore();
  const acik=()=>mode!=='klasik' && !reduce?.matches && !document.hidden;
  function stop(){for(const cancel of [...running]) cancel()}
  reduce?.addEventListener?.('change',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()});
  window.addEventListener('storage',e=>{if(e.key===key){stop();restore()}});
  function unlock(){
    if(!sound || mode==='klasik' || !window.AudioContext) return;
    try {
      audio??=new window.AudioContext();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('keydown',unlock);
  function tone(freq,delay=0,length=.12){
    if(window.KazTercih?.v.ses==='0' || !sound || mode==='klasik' || document.hidden || audio?.state!=='running') return;
    try {
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(Number(window.KazTercih?.v.ses||45)/1000,t+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);osc.stop(t+length);
    } catch {}
  }
  function alan(){
    return `<div class="sohbet-alan">
      <label for="kazEfekt22">Kazma efektleri</label>
      <select id="kazEfekt22">${modes.map((id,i)=>`<option value="${id}" ${mode===id?'selected':''}>${['Klasik · Eski animasyon','Hafif · Az parçacık, sarsıntısız','Tam · Çatlaklar, parıltı ve darbe'][i]}</option>`).join('')}</select>
      <small>Klasik mod yeni efektleri ve envantere uçuşu kapatır. Hareket azaltma açıksa yeni görsel efektler oynatılmaz.</small>
      <label class="sohbet-onay"><input type="checkbox" id="kazSes22" ${sound?'checked':''}> Kazma ve keşif sesleri (Hafif ve Tam)</label>
    </div>`;
  }
  function kaydet(ic){
    const value=K.$('#kazEfekt22',ic)?.value;
    if(!modes.includes(value)) return;
    stop();mode=value;sound=!!K.$('#kazSes22',ic)?.checked;
    unlock();
    try {localStorage.setItem(key,JSON.stringify({mode,sound}))}
    catch {K.tost('Kazma tercihi yalnızca bu sekmede geçerli.','kotu')}
  }
  function animate(el,frames,duration){
    if(!el?.animate) return;
    const anim=el.animate(frames,{duration,easing:'ease-out'});
    const cancel=()=>{running.delete(cancel);anim.cancel()};
    running.add(cancel);
    anim.onfinish=anim.oncancel=()=>running.delete(cancel);
  }
  function sayac(btn,k,busy){
    const before=previous.get(btn);
    previous.set(btn,k);
    if(before>0 && k===0 && !busy && acik())
      animate(btn,[{outline:'1px solid #ffdc7d'},{outline:'14px solid transparent'}],650);
  }
  // Yerel koordinatlarda balistik parçalar. Her karede DOM ölçümü yapılmaz.
  function burst(host,x,y,rank,color,impact=false){
    if(!host?.clientWidth || !host.clientHeight || !acik()) return;
    const light=mode==='hafif';
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    if(!ctx) return;
    const scale=Math.min(2,window.devicePixelRatio||1);
    const radius=impact?110:Math.min(265,Math.max(115,rank*36+65),
      Math.max(70,(window.innerWidth||600)/2-24));
    const size=radius*2;
    canvas.width=canvas.height=Math.round(size*scale);
    canvas.style.cssText=`position:absolute;pointer-events:none;z-index:4;width:${size}px;height:${size}px;left:${x-radius}px;top:${y-radius}px`;
    canvas.setAttribute('aria-hidden','true');
    host.appendChild(canvas);
    ctx.scale(scale,scale);ctx.translate(radius,radius);
    const duration=impact?560:620+rank*110;
    const count=Math.round((impact?8:9+rank*6)*(light ? .45:1));
    const particles=Array.from({length:count},(_,i)=>{
      const a=impact?Math.PI*(1.1+Math.random()*.8):2*Math.PI*(i+Math.random())/count;
      const speed=radius*(.36+Math.random()*.54);
      return {x:Math.cos(a)*speed,y:Math.sin(a)*speed,r:1.4+Math.random()*2.7,a};
    });
    let frame;
    const cancel=()=>{cancelAnimationFrame(frame);canvas.remove();running.delete(cancel)};
    running.add(cancel);
    const start=performance.now();
    let last=-Infinity;
    function draw(now){
      if(window.KazTercih && now-last < 1000/Number(window.KazTercih.v.fps)-1){frame=requestAnimationFrame(draw);return}
      last=now;
      const t=Math.max(0,(now-start)/duration);
      if(t>=1 || !host.isConnected || document.hidden || reduce?.matches) return cancel();
      ctx.clearRect(-radius,-radius,size,size);
      ctx.globalAlpha=(1-t)**1.4;
      ctx.strokeStyle=color;
      if(impact && !light){
        ctx.lineWidth=1.6;
        for(const dir of [-1,1]){
          ctx.beginPath();ctx.moveTo(0,0);
          for(const [dx,dy] of [[9,11],[6,16],[19,20],[27,34],[44,38]]){
            if(dy>t*230) break;
            ctx.lineTo(dx*dir,dy*(dir<0 ? .78:1));
          }
          ctx.stroke();
        }
      }
      if(rank===6 && !light){
        ctx.save();
        ctx.rotate(t*.35);
        for(let i=0;i<12;i++){
          const inner=radius*(.18+t*.38);
          const outer=inner+radius*(i%2 ? .21 : .38)*Math.sin(Math.PI*t);
          ctx.beginPath();
          ctx.moveTo(inner,-3);ctx.lineTo(outer,0);ctx.lineTo(inner,3);
          ctx.fillStyle=i%2?color:'#ffd49a';
          ctx.fill();ctx.rotate(Math.PI/6);
        }
        ctx.restore();
      }
      if(rank>=2 && !light){
        ctx.lineWidth=2.5*(1-t);
        ctx.beginPath();ctx.arc(0,0,radius*(.1+.83*Math.sqrt(t)),0,Math.PI*2);ctx.stroke();
        if(rank>=5){
          ctx.lineWidth=1;
          ctx.beginPath();ctx.arc(0,0,radius*(.08+.66*Math.sqrt(t)),0,Math.PI*2);ctx.stroke();
        }
      }
      particles.forEach((p,i)=>{
        const f=1-(1-t)**2,px=p.x*f,py=p.y*f+radius*t*t*(impact ? .88:.28);
        ctx.save();ctx.translate(px,py);ctx.rotate(p.a+t*3);
        ctx.fillStyle=i%4===0 && rank>0?'#fff4d0':color;
        if(rank>0 && i%2===0){
          ctx.beginPath();
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4,r=p.r*(j%2 ? .48:2.1);
            ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
          }
          ctx.fill();
        } else ctx.fillRect(-p.r,-p.r,p.r*2,p.r*1.4);
        ctx.restore();
      });
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  function darbe(scene,x,y){
    tone(112,0,.08);
    if(!acik()) return;
    burst(scene,x,y,0,'#efad62',true);
    if(mode==='tam' && window.KazTercih?.v.sars!==false) animate(scene,[{translate:'0 0'},{translate:'-2px 1px'},{translate:'2px 0'},{translate:'0 0'}],165);
  }
  function buluntu(e,rank){
    if(window.KazTercih?.v.kesif===false) return;
    const color=K.esyaRenk(e);
    const notes=[330,392,440,523,659,784,988];
    tone(notes[rank],0,.24);
    if(rank>=3) tone(notes[rank]*1.5,.09,.28);
    if(rank>=5) tone(notes[rank]*2,.18,.32);
    if(!acik()) return;
    const host=K.$(rank>=3?'.bulunan-perde .isin':'#madenSahne');
    if(!host) return;
    const anchor=rank>=3?host.parentElement:host;
    if(!anchor) return;
    burst(anchor,anchor.clientWidth/2,anchor.clientHeight*(rank>=3 ? .46:.4),rank,rank?color:'#c5966c');
    const card=K.$(rank>=3?'.bulunan-perde .esya':'#sonBulunan .esya');
    if(card && rank>=1) animate(card,[{boxShadow:'0 0 0 transparent'},{boxShadow:`0 0 ${12+rank*4}px ${color}`},{boxShadow:'0 0 0 transparent'}],650+rank*100);
  }
  function preview(host,draft){
    if(reduce?.matches)return K.tost('Sistemde hareket azaltma açık.');
    stop();
    if(draft==='klasik')return animate(host.querySelector('button'),[{translate:'0 0'},{translate:'2px -4px'},{translate:'0 0'}],350);
    const prior=mode;
    try{mode=draft;burst(host,host.clientWidth/2,host.clientHeight/2,5,'#ffb020')}finally{mode=prior}
  }
  window.KazEfekt={preview,acik,alan,kaydet,sayac,darbe,buluntu};
})();
