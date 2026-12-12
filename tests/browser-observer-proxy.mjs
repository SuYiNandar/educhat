// Local acceptance observer only. No application route, dependency or DB change.
// Chrome is operated through CUA. The observer measures rendered DOM and saves
// only dimensions/counts locally; it never reads input values, cookies or tokens.
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const output = 'docs/STAGE1_2_BROWSER_METRICS.json'
const measurements = existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')) : []
const observer = String.raw`(() => {
let errors=0, stress=false;
window.addEventListener('error',()=>errors++);
window.addEventListener('unhandledrejection',()=>errors++);
function mount(){
 const panel=document.createElement('aside');panel.id='acceptance-observer';panel.setAttribute('aria-label','Local acceptance diagnostics');
 panel.style.cssText='position:fixed;z-index:9999;bottom:0;left:0;max-width:100vw;box-sizing:border-box;padding:4px;background:#111827;color:#fff;font:11px system-ui;border:1px solid #fff';
 const display=document.createElement('pre');display.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:0;max-height:90px;overflow:auto';
 const save=document.createElement('button');save.textContent='Save layout evidence';
 const close=document.createElement('button');close.textContent='Hide diagnostics';
 const stressButton=document.createElement('button');stressButton.textContent='Stress rendered text only';
 for(const button of [save,stressButton,close])button.style.cssText='padding:5px;margin:2px;background:white;color:#111827;border:1px solid #64748b;border-radius:4px;font:11px system-ui';
 function measure(){
  const own=e=>panel.contains(e), visible=e=>e.getClientRects().length>0;
  const all=[...document.body.querySelectorAll('*')].filter(e=>!own(e)&&visible(e));
  const dimensions=e=>({tag:e.tagName,client:e.clientWidth,scroll:e.scrollWidth});
  const containers=all.filter(e=>e.matches('main,form,textarea,[data-messaging-layout],.chat-thread-shell')||getComputedStyle(e).overflowY==='auto').map(dimensions);
  const fields=all.filter(e=>e.matches('input,textarea,select'));
  const name=e=>e.getAttribute('aria-label')||document.getElementById(e.getAttribute('aria-labelledby'))?.textContent||e.labels?.[0]?.textContent||e.textContent?.trim();
  const badFields=fields.filter(e=>!e.id||!e.name||!name(e)).length;
  const ids=all.map(e=>e.id).filter(Boolean), duplicateIds=ids.length-new Set(ids).size;
  const badButtons=all.filter(e=>e.matches('button')&&!name(e)).length;
  const outside=all.filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left < -1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('dialog:not([open])')&&!e.classList.contains('skip-link')&&!e.classList.contains('sr-only')}).slice(0,15).map(e=>({tag:e.tagName,right:Math.round(e.getBoundingClientRect().right),left:Math.round(e.getBoundingClientRect().left)}));
  const send=all.find(e=>e.matches('form button[type="submit"]'))?.getBoundingClientRect();
  return {path:location.pathname,width:innerWidth,height:innerHeight,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,containers,badFields,duplicateIds,badButtons,outside,send:send?{left:Math.round(send.left),right:Math.round(send.right)}:null,errors,stress};
 }
 function render(){const m=measure();display.textContent=JSON.stringify(m);return m}
 save.onclick=async()=>{const m=render();const response=await fetch('/__acceptance/evidence',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(m)});save.textContent=response.ok?'Evidence saved':'Save failed'};
 close.onclick=()=>panel.remove();
 stressButton.onclick=()=>{
  for(const e of document.querySelectorAll('[data-messaging-layout] h3,[data-messaging-layout] span,[data-messaging-layout] p[dir="auto"]')){
   if(!panel.contains(e)&&e.textContent.trim())e.textContent='AcademicSupport_'+ 'LongIdentifier'.repeat(16)+' ภาษาไทย မြန်မာစာ';
  }
  stress=true;render();
 };
 panel.append(display,save,stressButton,close);document.body.append(panel);render();
 const timer=setInterval(()=>{if(!panel.isConnected)clearInterval(timer);else render()},1000);
}
if(document.readyState==='complete')setTimeout(mount,1000);else window.addEventListener('load',()=>setTimeout(mount,1000),{once:true});
})();`
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost:3103').pathname
  if(path==='/__acceptance/observer.js'){
   res.writeHead(200,{'content-type':'text/javascript','cache-control':'no-store'});res.end(observer);return
  }
  if(path==='/__acceptance/evidence'&&req.method==='POST'){
   if(req.headers.origin!=='http://localhost:3103')throw Error('origin mismatch')
   let body='';for await(const chunk of req){body+=chunk;if(body.length>20000)throw Error('too large')}
   const data=JSON.parse(body)
   if(!/^\/(teacher|student|login|register)/.test(data.path)||!Number.isFinite(data.width)||/password|token|cookie|secret/i.test(body))throw Error('invalid evidence')
   measurements.push({...data,capturedAt:new Date().toISOString()});writeFileSync(output,JSON.stringify(measurements,null,2)+'\n');res.writeHead(204);res.end();return
  }
  const headers={...req.headers,host:'localhost:3000','accept-encoding':'identity'}
  let body;if(!['GET','HEAD'].includes(req.method)){const chunks=[];for await(const chunk of req)chunks.push(chunk);body=Buffer.concat(chunks)}
  const upstream=await fetch(new URL(req.url,'http://127.0.0.1:3000'),{method:req.method,headers,body,redirect:'manual'})
  const responseHeaders={};upstream.headers.forEach((v,k)=>{if(!['content-length','content-encoding','transfer-encoding','set-cookie'].includes(k))responseHeaders[k]=v});
  const cookies=upstream.headers.getSetCookie();if(cookies.length)responseHeaders['set-cookie']=cookies
  responseHeaders['cache-control']='no-store'
  const html=(upstream.headers.get('content-type')||'').includes('text/html')
  const data=html?(await upstream.text()).replace('</body>','<script src="/__acceptance/observer.js" defer></script></body>'):Buffer.from(await upstream.arrayBuffer())
  res.writeHead(upstream.status,responseHeaders);res.end(data)
 }catch{res.writeHead(502,{'content-type':'text/plain'});res.end('Local observer unavailable; no request data logged.')}
})
server.listen(3103,'127.0.0.1',()=>console.log('Read-only DOM observer at http://localhost:3103; application backend remains localhost:3000. No request data logged.'))
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)))
