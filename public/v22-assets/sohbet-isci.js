// Salt okunur sohbet. Sekmeler sunucuya paket iletemez.
const slug=new URL(self.location.href).searchParams.get('slug');
const url=self.location.origin.replace(/^http/,'ws')+'/api/chat-ws?slug='+encodeURIComponent(slug);
const ports=new Set();
let ws,ready;
function remove(port){
  ports.delete(port);
  port.close();
  if(!ports.size && ws){
    const last=ws;
    ws=ready=null;
    last.close();
  }
}
function end(code){
  ws=ready=null;
  for(const port of ports){
    port.postMessage({type:'end',code});
    remove(port);
  }
}
self.onconnect=({ports:[port]})=>{
  ports.add(port);
  port.onmessage=e=>{if(e.data==='close') remove(port)};
  port.onmessageerror=()=>remove(port);
  port.postMessage({type:'connected'});
  if(ready) port.postMessage({type:'packet',raw:ready});
  if(ws) return;
  try {
    const current=ws=new WebSocket(url);
    current.onclose=e=>{if(ws===current) end(e.code)};
    current.onmessage=({data})=>{
      if(ws!==current) return;
      if(!ready){
        try {
          const packet=JSON.parse(data);
          // Eski bir hazır paketi yeni yayın doğrulaması sayılmaz.
          if(packet.type==='ready') ready=JSON.stringify({...packet,live:false});
        } catch {}
      }
      for(const p of ports) p.postMessage({type:'packet',raw:data});
    };
  } catch { end(1006); }
};
