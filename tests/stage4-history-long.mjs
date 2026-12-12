// Authorized Stage 4 integration browser acceptance. No trace/HAR/storage-state output,
// account creation, destructive actions, migrations, model calls or DB fixtures.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { acceptanceEnv, approvedUrl } from './helpers/acceptance-config.mjs'
const {chromium}=await import(pathToFileURL(process.env.ACCEPTANCE_PLAYWRIGHT_MODULE || '/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'))
const env=acceptanceEnv(), base='http://localhost:3000', api=JSON.parse(readFileSync(existsSync('docs/STAGE4_API_RESULTS.json')?'docs/STAGE4_API_RESULTS.json':'docs/PHASE1B_LIVE_RESULTS.json','utf8'))
if(env.ACCEPTANCE_STAGING_CONFIRMED!=='true'||env.ACCEPTANCE_BASE_URL!==base||env.ACCEPTANCE_PROJECT_URL!==approvedUrl||api.counts.FAIL||api.counts.BLOCKED)throw Error('APPROVED_TARGET_OR_FIXTURE_MISMATCH')
const focused=process.env.STAGE4_STUDENT_FOCUS==='remaining'
const output=focused?'docs/STAGE4_STUDENT_RETEST_RESULTS.json':'docs/STAGE4_HISTORY_LONG_RESULTS.json',shots='docs/screenshots/stage4'
mkdirSync(shots,{recursive:true})
if(existsSync(output)&&!existsSync('docs/STAGE4_HISTORY_LONG_INITIAL_RESULTS.json'))copyFileSync(output,'docs/STAGE4_HISTORY_LONG_INITIAL_RESULTS.json')
const report={startedAt:new Date().toISOString(),target:base,buildId:readFileSync('.next/BUILD_ID','utf8').trim(),results:[],measurements:[],screenshots:[],diagnostics:[],contrast:[]}
function save(){report.counts=report.results.reduce((c,r)=>(c[r.status]=(c[r.status]||0)+1,c),{PASS:0,FAIL:0,BLOCKED:0,SKIPPED:0,UNVERIFIED:0});writeFileSync(output,JSON.stringify(report,null,2)+'\n')}
function ensure(v,code){if(!v)throw Error(code)}
async function test(name,fn){if(focused&&!['DEDICATED_STUDENT_BROWSER_AUTH','PREVIEW_FAILURE_REMAINS_VISIBLE_AND_INDIVIDUAL_RETRY_RECOVERS','HISTORY_PAGING_PRESERVES_ROWS_ON_FAILURE_AND_LOADS_NEXT_PAGE','MOCKED_DELETE_SUCCESS_REFRESHES_RECENTS_WITH_NO_LIVE_DELETE'].includes(name))return;try{await fn();report.results.push({name,status:'PASS'});console.log(name+': PASS');save();return true}catch(e){report.results.push({name,status:'FAIL',reason:/^[A-Z0-9_]+$/.test(e.message)?e.message:'BROWSER_OPERATION_FAILED'});let summary=e.message.split('\n')[0];for(const [key,value]of Object.entries(env))if(value&&/(KEY|PASSWORD|TOKEN)/.test(key))summary=summary.replaceAll(value,'[REDACTED]');report.failureDiagnostics??=[];report.failureDiagnostics.push({name,type:e.name,summary:summary.slice(0,300)});if(a?.page)await capture(a.page,'failed-'+name.toLowerCase(),a.page.viewportSize().width);console.log(name+': FAIL');save();return false}}
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true})
const contexts=[]
async function actor(label){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});contexts.push(context)
 const page=await context.newPage();page.setDefaultTimeout(20000)
 const diag={actor:label,pageErrors:0,consoleErrors:0,failedRequests:[],httpErrors:[]};report.diagnostics.push(diag)
 page.on('pageerror',()=>diag.pageErrors++);page.on('console',m=>{if(m.type()==='error')diag.consoleErrors++})
 const sanitized=url=>{try{const u=new URL(url);return {host:u.host,path:u.pathname.replace(/[a-f0-9-]{36}/g,':id')}}catch{return {host:'unknown',path:'unknown'}}}
 page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')diag.failedRequests.push(sanitized(r.url()))})
 page.on('response',r=>{if(r.status()>=400)diag.httpErrors.push({...sanitized(r.url()),status:r.status()})})
 if(label!=='PUBLIC'){
  await page.goto(base+'/login');await page.getByLabel('Email',{exact:true}).fill(env[`ACCEPTANCE_${label}_EMAIL`]);await page.getByLabel('Password',{exact:true}).fill(env[`ACCEPTANCE_${label}_PASSWORD`]);await page.getByRole('button',{name:'Sign In',exact:true}).click();await page.waitForURL(base+(label.startsWith('TEACHER')?'/teacher':'/student'));await page.locator('main').waitFor()
 }
 return {context,page,diag}
}
async function capture(page,key,width){const file=`${key}-${width}.png`;await page.screenshot({path:`${shots}/${file}`,fullPage:true,animations:'disabled'});report.screenshots.push({file:`screenshots/stage4/${file}`,width,height:page.viewportSize().height,sha256:createHash('sha256').update(readFileSync(`${shots}/${file}`)).digest('hex')})}
async function measure(page,route,width,state='normal'){
 const m=await page.evaluate(()=>{
  const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden',all=[...document.body.querySelectorAll('*')].filter(visible)
  const rect=e=>{const r=e.getBoundingClientRect();return {left:+r.left.toFixed(2),right:+r.right.toFixed(2),top:+r.top.toFixed(2),bottom:+r.bottom.toFixed(2)}}
  const name=e=>e.getAttribute('aria-label')||document.getElementById(e.getAttribute('aria-labelledby'))?.textContent||e.labels?.[0]?.textContent||e.textContent?.trim()||e.title
  const fields=all.filter(e=>e.matches('input,textarea,select')),ids=all.map(e=>e.id).filter(Boolean)
  const containers=all.filter(e=>e.matches('main,form,textarea,[data-messaging-layout],.chat-thread-shell')||['auto','scroll'].includes(getComputedStyle(e).overflowY)).map(e=>({tag:e.tagName,client:e.clientWidth,scroll:e.scrollWidth,rect:rect(e)}))
  const outside=all.filter(e=>{if(e.closest('svg')||e.classList.contains('sr-only')||e.classList.contains('skip-link'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left < -1)&&getComputedStyle(e).position!=='fixed'}).slice(0,12).map(e=>({tag:e.tagName,classes:e.className,rect:rect(e)}))
  const controls=all.filter(e=>e.matches('form textarea,form button[type="submit"]')).map(e=>({tag:e.tagName,rect:rect(e),scroll:e.scrollWidth,client:e.clientWidth}))
  const bubbles=all.filter(e=>e.matches('.chat-thread-shell p[dir="auto"]')).map(e=>({rect:rect(e.parentElement),client:e.clientWidth,scroll:e.scrollWidth}))
  return {viewport:innerWidth,height:innerHeight,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,containers,outside,controls,bubbles,badFields:fields.filter(e=>!e.id||!e.name||!name(e)).length,duplicateIds:ids.length-new Set(ids).size,badButtons:all.filter(e=>e.matches('button')&&!name(e)).length}
 })
 const entry={route,width,state,...m};report.measurements.push(entry);save()
 ensure(m.document<=width+1&&m.body<=width+1,'DOCUMENT_HORIZONTAL_OVERFLOW')
 ensure(m.containers.every(c=>c.scroll<=c.client+1),'CONTAINER_HORIZONTAL_OVERFLOW')
 ensure(m.outside.length===0,'ELEMENT_OUTSIDE_VIEWPORT')
 ensure(m.controls.every(c=>c.rect.left>=-1&&c.rect.right<=width+1),'COMPOSER_CONTROL_CLIPPED')
 if(/\/(chat|messages)\/.+/.test(route))ensure(m.controls.every(c=>c.rect.top>=-1&&c.rect.bottom<=m.height+1),'COMPOSER_OUTSIDE_VISIBLE_HEIGHT')
 ensure(m.bubbles.every(b=>b.rect.left>=-1&&b.rect.right<=width+1&&b.scroll<=b.client+1),'MESSAGE_BUBBLE_OVERFLOW')
 ensure(m.badFields===0&&m.duplicateIds===0&&m.badButtons===0,'ACCESSIBLE_NAME_OR_ID_FAILURE')
}
let a
try{
 await test('AUTHENTICATED_LONG_HISTORY_FIXTURE',async()=>{a=await actor('STUDENT_A')});if(!a)throw Error('NO_SESSION')
 const row={id:'22222222-2222-4222-8222-222222222222',student_id:env.ACCEPTANCE_STUDENT_A_ID,subject_id:api.fixtures.subject,title:'LongConversationIdentifier'.repeat(12)+' ภาษาไทย မြန်မာစာ',created_at:'2026-12-04T00:00:00Z',updated_at:'2026-12-04T00:00:00.123456+00:00',subject:{name:'LongSubjectIdentifier'.repeat(12)+' ภาษาไทย မြန်မာစာ'}}
 await a.context.route('**/*',route=>route.request().method()==='DELETE'?route.abort():route.continue())
 await a.page.route('**/rest/v1/ai_chat_sessions?*',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify([row])}))
 await a.page.route('**/rest/v1/ai_messages?*',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{id:row.id,role:'assistant',content:'LongPreviewIdentifier'.repeat(25)+' ภาษาไทย မြန်မာစာ',created_at:row.updated_at}])}))
 for(const theme of ['light','dark'])for(const width of [320,390,768,1024,1440])await test(`LONG_HISTORY_AND_CONFIRMATION_${theme}_${width}`,async()=>{
  await a.context.addCookies([{name:'educhat-theme',value:theme,url:base}]);await a.page.setViewportSize({width,height:900});await a.page.goto(base+'/student/ai-chats');await a.page.locator('main').waitFor();await a.page.getByRole('status',{name:'Loading conversations',exact:true}).waitFor({state:'hidden'});await a.page.locator('article[data-conversation-id]').waitFor();await measure(a.page,'/student/ai-chats',width,'fixture-long-history-'+theme);if(width===390)await capture(a.page,'fixture-long-history-'+theme,width)
  await a.page.getByRole('button',{name:/^Delete conversation:/}).click();const dialog=a.page.getByRole('alertdialog',{name:'Delete conversation?',exact:true});await dialog.waitFor();const box=await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,client:e.clientWidth,scroll:e.scrollWidth}});ensure(box.left>=0&&box.right<=width&&box.scroll<=box.client,'CONFIRMATION_OVERFLOW');if(width===320)await capture(a.page,'fixture-long-confirmation-'+theme,width);await a.page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'})
 })
}catch{report.results.push({name:'LONG_HISTORY_COMPLETION',status:'BLOCKED',reason:'BROWSER_OPERATION_FAILED'})}
finally{for(const context of contexts)await context.close();await browser.close();report.finishedAt=new Date().toISOString();save();console.log('LONG_HISTORY_COUNTS: '+JSON.stringify(report.counts));process.exitCode=report.counts.FAIL||report.counts.BLOCKED?1:0}
