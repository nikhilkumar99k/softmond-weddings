// node --experimental-websocket render.mjs out W H AA t1,t2,...   |  out W H AA all:N[:from:to]
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const here=path.dirname(new URL(import.meta.url).pathname);
const [out,W,H,AA,ts]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const port=9600+Math.floor(Math.random()*300),prof=fs.mkdtempSync(path.join(os.tmpdir(),'dance-'));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--disable-gpu-watchdog',`--remote-debugging-port=${port}`,`--user-data-dir=${prof}`,'file://'+here+'/index.html'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let url;for(let i=0;i<60&&!url;i++){try{url=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{}if(!url)await sleep(250)}
const ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);let id=0;const pend=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description??JSON.stringify(r.result));return r.result.result.value};
await sleep(400);
for(let i=0;i<4;i++)await send('Runtime.evaluate',{expression:`window.DATA=window.DATA||{};DATA.p${i}='data:image/png;base64,${fs.readFileSync(here+`/p${i}.png`).toString('base64')}';1`});await send('Runtime.evaluate',{expression:'DATA.radii='+fs.readFileSync(here+'/radii.json','utf8')});
try{console.log(await ev(`init(${JSON.stringify((fs.readFileSync(here+'/'+(process.env.FRAG||'film.frag'),'utf8').replace('precision highp float;','precision highp float;\n#define V '+(process.env.V||0))))})`));
let list;if(ts.startsWith('all:')){const[,n,a,b]=ts.split(':').map(Number);list=Array.from({length:n},(_,i)=>[i/n,String(i).padStart(4,'0'),1/n]).slice(a||0,b||n)}else list=ts.split(',').map(t=>[+t,'t'+t,1/240]);
for(const[t,name,step]of list){const f=`${out}/${name}.png`;if(ts.startsWith('all:')&&fs.existsSync(f))continue;const s=Date.now();const d=await ev(`frame(${t},${W},${H},${AA},${step*.5})`);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(name,Date.now()-s,'ms')}
}catch(e){console.error(String(e).slice(0,3000))}
chrome.kill();process.exit(0);
