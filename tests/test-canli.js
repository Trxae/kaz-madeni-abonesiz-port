const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const site='https://kazmadenibedava.pages.dev';
const events={}, parent={postMessage(){}};
let tick,buffer=9;
const v={currentTime:100, playbackRate:1, readyState:4, buffered:{length:1,start:()=>90,end:()=>100+buffer}};
const document={querySelector:()=>v,addEventListener(){}};
const window={parent,addEventListener:(key,fn)=>events[key]=fn};
vm.runInNewContext(fs.readFileSync('extensions/KazCanli/canli.js','utf8'),{
  window,document,parent,location:{ancestorOrigins:[site]},setInterval:fn=>tick=fn
});
const toggle=(acik,origin=site)=>events.message({source:parent,origin,data:{tip:'kaz-canli-ayar',acik}});
function test(n,expected){while(n--)tick();assert.equal(v.playbackRate,expected)}
toggle(true,'https://example.com');test(4,1);
toggle(true);test(2,1);test(1,1.04);
buffer=15;test(1,1.08);
buffer=2;test(1,1);
buffer=8;test(3,1.04);
v.paused=true;test(1,1);
v.paused=false;test(3,1.04);
toggle(false);test(3,1);
toggle(true);v.playbackRate=1.25;test(4,1.25);
console.log('Playback tests passed');

let pauses=0;v.pause=()=>pauses++;
const pref=origin=>events.message({source:parent,origin,data:{tip:'kaz-canli-ayar',acik:false,ses:'25',oynat:'Duraklat'}});
pref('https://example.com');assert.equal(pauses,0);
pref(site);assert.equal(v.volume,.25);assert.equal(pauses,1);
v.volume=.6;pref(site);assert.equal(v.volume,.6);assert.equal(pauses,1);
