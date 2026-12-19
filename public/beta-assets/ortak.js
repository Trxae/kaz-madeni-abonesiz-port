(() => {
  // Her kanal için ayrı işçi. Gönderim daima sekmenin kendi HTTP kuyruğunda.
  window.KazOrtak = url => {
    if(typeof SharedWorker==='undefined') return new WebSocket(url);
    let worker;
    try {
      worker=new SharedWorker('/beta-assets/sohbet-isci.js?v=1&slug='+
        encodeURIComponent(new URL(url).searchParams.get('slug')));
    } catch { return new WebSocket(url); }
    const port=worker.port;
    let direct,closed=false,detached=false;
    const client={readyState:0,close(){
      if(closed) return;
      closed=true;
      client.readyState=3;
      detach();
      direct?.close();
    }};
    function detach(){
      clearTimeout(timer);
      if(detached) return;
      detached=true;
      port.postMessage('close');
      port.close();
    }
    function finish(code){
      if(closed) return;
      client.close();
      client.onclose?.({code});
    }
    function message(data){
      if(closed) return;
      client.readyState=1;
      client.onmessage?.({data});
    }
    function fallback(){
      if(closed || detached) return;
      detach();
      try {
        direct=new WebSocket(url);
        direct.onmessage=e=>message(e.data);
        direct.onclose=e=>finish(e.code);
        direct.onerror=()=>client.onerror?.();
      } catch { finish(1006); }
    }
    const timer=setTimeout(fallback,5000);
    worker.onerror=fallback;
    port.onmessageerror=fallback;
    port.onmessage=({data})=>{
      if(detached) return;
      clearTimeout(timer);
      if(data.type==='end') finish(data.code);
      else if(data.type==='packet') message(data.raw);
    };
    return client;
  };
})();
