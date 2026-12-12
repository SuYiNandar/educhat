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
const output=focused?'docs/STAGE10_STUDENT_RETEST_RESULTS.json':'docs/STAGE10_STUDENT_RESULTS.json',shots='docs/screenshots/stage10/student'
mkdirSync(shots,{recursive:true})
if(existsSync(output)&&!existsSync('docs/STAGE10_STUDENT_INITIAL_RESULTS.json'))copyFileSync(output,'docs/STAGE10_STUDENT_INITIAL_RESULTS.json')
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
async function capture(page,key,width){await page.waitForLoadState('networkidle');await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});const file=`${key}-${width}.png`;await page.screenshot({path:`${shots}/${file}`,fullPage:false,animations:'disabled'});report.screenshots.push({file:`screenshots/stage10/student/${file}`,width,height:page.viewportSize().height,sha256:createHash('sha256').update(readFileSync(`${shots}/${file}`)).digest('hex')})}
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
const f=api.fixtures;let a,b,deleteMode='blocked',deleteRequests=0,releaseDelete
const baseSubjects='**/rest/v1/subjects?*',baseSessions='**/rest/v1/ai_chat_sessions?*',baseMessages='**/rest/v1/ai_messages?*'
async function overview(){await a.page.goto(base+'/student');await a.page.locator('main').waitFor();await a.page.getByRole('status',{name:'Loading subjects',exact:true}).waitFor({state:'hidden'});await a.page.getByRole('heading',{name:'Available subjects',exact:true}).waitFor()}
async function history(){await a.page.goto(base+'/student/ai-chats');await a.page.locator('main').waitFor();await a.page.getByRole('status',{name:'Loading conversations',exact:true}).waitFor({state:'hidden'})}
const listQuery=route=>(new URL(route.request().url()).searchParams.get('select')||'').includes('student_id')&&(new URL(route.request().url()).searchParams.get('select')||'').includes('subject_id')&&(new URL(route.request().url()).searchParams.get('select')||'').includes('updated_at')
try{
 await test('DEDICATED_STUDENT_BROWSER_AUTH',async()=>{a=await actor('STUDENT_A');b=await actor('STUDENT_B')})
 if(!a||!b)throw Error('BROWSER_SESSION_REQUIRED')
 await a.context.route('**/*',async route=>{if(route.request().method()!=='DELETE')return route.continue();deleteRequests++;if(deleteMode==='pending'){await new Promise(resolve=>{releaseDelete=resolve});return route.fulfill({status:503,contentType:'application/json',body:'{"error":"Simulated unavailable"}'})}if(deleteMode==='success')return route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});return route.fulfill({status:503,contentType:'application/json',body:'{"error":"Live deletion blocked by acceptance harness"}'})})
 await test('SUBJECT_SEARCH_NAMES_TEACHERS_AND_NO_RESULTS',async()=>{
  await overview();const input=a.page.getByRole('searchbox',{name:'Search available subjects',exact:true});const first=a.page.locator('article[data-subject-id]').first(),name=await first.locator('h3').textContent();await input.fill(name);ensure(await a.page.locator('article[data-subject-id]').count()>=1,'NAME_SEARCH');await input.fill('Phase 1 TEACHER A');ensure(await a.page.locator('article[data-subject-id]').count()>=1,'TEACHER_SEARCH');await input.fill('acceptance_nonexistent_subject_867530999');await a.page.getByRole('heading',{name:'No matching subjects',exact:true}).waitFor();await a.page.getByRole('button',{name:'Clear search',exact:true}).click();ensure(await a.page.locator('article[data-subject-id]').count()>0,'CLEAR_SEARCH_FAILED')
 })
 await test('SUBJECT_QUERY_FAILURE_IS_ERROR_AND_RETRY_RECOVERS',async()=>{
  await a.page.route(baseSubjects,route=>route.fulfill({status:503,contentType:'application/json',body:'{"message":"Simulated failure"}'}));await a.page.goto(base+'/student');await a.page.getByRole('heading',{name:'Subjects couldn’t load',exact:true}).waitFor();ensure(await a.page.getByText('No subjects available yet',{exact:true}).count()===0,'FALSE_EMPTY_SUBJECTS');await capture(a.page,'fixture-subject-query-error',1440);await a.page.unroute(baseSubjects);await a.page.getByRole('button',{name:'Try again',exact:true}).click();await a.page.getByRole('heading',{name:'Available subjects',exact:true}).waitFor()
 })
 await test('SUCCESSFUL_EMPTY_SUBJECTS_AND_MISSING_TEACHER_ARE_TRUTHFUL',async()=>{
  await a.page.route(baseSubjects,route=>route.fulfill({status:200,contentType:'application/json',body:'[]'}));await overview();await a.page.getByRole('heading',{name:'No subjects available yet',exact:true}).waitFor();await a.page.unroute(baseSubjects)
  const row={id:f.subject,teacher_id:env.ACCEPTANCE_TEACHER_A_ID,name:'Academic support ภาษาไทย မြန်မာစာ',description:null,teacher:null};await a.page.route(baseSubjects,route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify([row])}));await overview();await a.page.getByText('Teacher information unavailable',{exact:true}).waitFor();await a.page.getByText('No description provided.',{exact:true}).waitFor();await a.page.unroute(baseSubjects)
 })
 await test('LONG_MULTILINGUAL_SUBJECT_AND_EMPTY_STATE_OVERFLOW',async()=>{
  const row={id:f.subject,teacher_id:env.ACCEPTANCE_TEACHER_A_ID,name:'AcademicIdentifier'.repeat(15)+' ภาษาไทย မြန်မာစာ',description:'DescriptionIdentifier'.repeat(15)+' ภาษาไทย မြန်မာစာ',teacher:{id:env.ACCEPTANCE_TEACHER_A_ID,full_name:'TeacherIdentifier'.repeat(12)}}
  await a.page.route(baseSubjects,route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify([row])}));for(const width of [320,390,768,1024,1440]){await a.page.setViewportSize({width,height:900});await overview();await measure(a.page,'/student',width,'fixture-long-subject');if(width===390)await capture(a.page,'fixture-long-multilingual-subject',width)}await a.page.unroute(baseSubjects)
 })
 await test('PENDING_SESSION_CREATION_BLOCKS_DUPLICATE_ACTIVATION_AND_FAILURE_UNLOCKS',async()=>{
  await a.page.setViewportSize({width:1440,height:900});await overview();let calls=0,release
  await a.page.route('**/api/chat-sessions',async route=>{if(route.request().method()!=='POST')return route.continue();calls++;await new Promise(resolve=>release=resolve);await route.fulfill({status:503,contentType:'application/json',body:'{"error":"Simulated failure"}'})});const button=a.page.locator(`article[data-subject-id="${f.subject}"] button`);await button.evaluate(e=>{e.click();e.click()});await a.page.getByText('Opening your subject conversation…',{exact:true}).waitFor();ensure(calls===1,'DUPLICATE_ACTIVATION');ensure(await a.page.getByRole('button',{name:/^Ask AI about /}).filter({visible:true}).evaluateAll(nodes=>nodes.every(e=>e.disabled)),'PENDING_ACTION_NOT_DISABLED');release();await a.page.getByRole('alert').filter({hasText:'We couldn’t open the chat.'}).waitFor();ensure(await button.isEnabled(),'CREATION_NOT_UNLOCKED');await a.page.unroute('**/api/chat-sessions')
 })
 await test('SESSION_LIST_FAILURE_IS_ERROR_AND_RETRY_RECOVERS',async()=>{
  await a.page.route(baseSessions,route=>listQuery(route)?route.fulfill({status:503,contentType:'application/json',body:'{"message":"Simulated unavailable"}'}):route.continue());await history();await a.page.getByRole('heading',{name:'Conversations couldn’t load',exact:true}).waitFor();ensure(await a.page.getByRole('heading',{name:'No AI conversations yet',exact:true}).count()===0,'FALSE_EMPTY_HISTORY');await a.page.unroute(baseSessions);await a.page.getByRole('button',{name:'Try again',exact:true}).click();await a.page.locator('article[data-conversation-id]').first().waitFor()
 })
 await test('SUCCESSFUL_EMPTY_HISTORY_HAS_REAL_SUBJECT_SELECTION_ACTION',async()=>{await a.page.route(baseSessions,route=>route.fulfill({status:200,contentType:'application/json',body:'[]'}));await history();await a.page.getByRole('heading',{name:'No AI conversations yet',exact:true}).waitFor();ensure(await a.page.getByRole('link',{name:'Explore subjects',exact:true}).getAttribute('href')==='/student','EMPTY_ACTION_BYPASSES_SUBJECT');await capture(a.page,'fixture-empty-history',1440);await a.page.unroute(baseSessions)})
 await test('PREVIEW_FAILURE_REMAINS_VISIBLE_AND_INDIVIDUAL_RETRY_RECOVERS',async()=>{
  await a.page.route(baseMessages,route=>route.fulfill({status:503,contentType:'application/json',body:'{"message":"Simulated failure"}'}));await history();const row=a.page.locator('article[data-conversation-id]').first();await row.getByText('Preview unavailable',{exact:true}).waitFor();await a.page.unroute(baseMessages);await row.getByRole('button',{name:/^Retry preview for /}).click();await row.getByText('Preview unavailable',{exact:true}).waitFor({state:'hidden'});ensure(await a.page.locator('article[data-conversation-id]').count()>0,'PREVIEW_FAILURE_LOST_HISTORY')
 })
 await test('HISTORY_PAGING_PRESERVES_ROWS_ON_FAILURE_AND_LOADS_NEXT_PAGE',async()=>{
  const rows=Array.from({length:23},(_,i)=>({id:`11111111-1111-4111-8111-${String(100-i).padStart(12,'0')}`,student_id:env.ACCEPTANCE_STUDENT_A_ID,subject_id:f.subject,title:`Paging fixture ${i+1}`,created_at:'2026-12-04T10:00:00Z',updated_at:'2026-12-04T10:00:00.123456+00:00',subject:{name:'Paging fixture subject'}}));let failNext=true
  await a.page.route(baseSessions,route=>{if(!listQuery(route))return route.continue();const u=new URL(route.request().url());ensure(u.searchParams.get('limit')==='21','UNBOUNDED_SESSION_PAGE');const cursor=u.searchParams.get('or');if(cursor){ensure(cursor.includes('.123456+00:00')&&cursor.includes(rows[19].id),'CURSOR_PRECISION_LOST');if(failNext){return route.fulfill({status:503,contentType:'application/json',body:'{"message":"Simulated paging failure"}'})}}return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(cursor?rows.slice(20):rows.slice(0,21))})})
  await a.page.route(baseMessages,route=>route.fulfill({status:200,contentType:'application/json',body:'[]'}));await history();ensure(await a.page.locator('article[data-conversation-id]').count()===20,'PAGE_SIZE');await a.page.getByRole('button',{name:'Load more conversations',exact:true}).click();await a.page.getByRole('heading',{name:'More conversations couldn’t load',exact:true}).waitFor();ensure(await a.page.locator('article[data-conversation-id]').count()===20,'PAGING_FAILURE_LOST_ROWS');failNext=false;await a.page.getByRole('button',{name:'Try again',exact:true}).click();await a.page.waitForFunction(()=>document.querySelectorAll('article[data-conversation-id]').length===23);ensure(await a.page.getByRole('button',{name:'Load more conversations',exact:true}).count()===0,'PAGING_DID_NOT_FINISH');await a.page.unroute(baseSessions);await a.page.unroute(baseMessages)
 })
 await test('CONFIRMATION_SAFE_FOCUS_ESCAPE_CANCEL_AND_MOCKED_FAILURE',async()=>{
  await history();const row=a.page.locator('article[data-conversation-id]').first(),trigger=row.getByRole('button',{name:/^Delete conversation:/});await trigger.click();const dialog=a.page.getByRole('alertdialog',{name:'Delete conversation?',exact:true});await dialog.waitFor();ensure(await dialog.getByRole('button',{name:'Cancel',exact:true}).evaluate(e=>e===document.activeElement),'UNSAFE_INITIAL_FOCUS');const close=dialog.getByRole('button',{name:'Close Delete conversation?',exact:true});await close.focus();await a.page.keyboard.press('Shift+Tab');ensure(await dialog.getByRole('button',{name:'Delete conversation',exact:true}).evaluate(e=>e===document.activeElement),'CONFIRMATION_BACKWARD_WRAP');await a.page.keyboard.press('Tab');ensure(await close.evaluate(e=>e===document.activeElement),'CONFIRMATION_FORWARD_WRAP');await a.page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});ensure(await trigger.evaluate(e=>e===document.activeElement),'CONFIRMATION_FOCUS_RESTORE');ensure(deleteRequests===0,'CANCEL_SENT_DELETE')
  await trigger.click();deleteMode='pending';await dialog.getByRole('button',{name:'Delete conversation',exact:true}).click();await a.page.waitForTimeout(100);ensure(await dialog.getByRole('button',{name:'Delete conversation',exact:true}).isDisabled(),'DELETE_NOT_PENDING');await a.page.keyboard.press('Escape');ensure(await dialog.isVisible(),'PENDING_DIALOG_DISMISSED');releaseDelete();await dialog.getByRole('alert').waitFor();ensure(await row.isVisible(),'FAILED_DELETE_REMOVED_ROW');await capture(a.page,'fixture-delete-failure',1440);await dialog.getByRole('button',{name:'Cancel',exact:true}).click();deleteMode='blocked'
 })
 await test('MOCKED_DELETE_SUCCESS_REFRESHES_RECENTS_WITH_NO_LIVE_DELETE',async()=>{
  await history();const id=await a.page.locator('article[data-conversation-id]').first().getAttribute('data-conversation-id'),row=a.page.locator('article[data-conversation-id="'+id+'"]');await a.page.evaluate(()=>{window.__stage4HistoryEvents=0;window.addEventListener('educhat:history-changed',()=>window.__stage4HistoryEvents++)});await row.getByRole('button',{name:/^Delete conversation:/}).click();deleteMode='success';await a.page.getByRole('alertdialog').getByRole('button',{name:'Delete conversation',exact:true}).click();await row.waitFor({state:'hidden'});ensure(await a.page.evaluate(()=>window.__stage4HistoryEvents)===1,'RECENT_REFRESH_EVENT_MISSING');await a.page.reload();await a.page.locator(`article[data-conversation-id="${id}"]`).waitFor();deleteMode='blocked';report.liveDeleteRequestsForwarded=0
 })
 await test('STUDENT_A_AND_B_HISTORY_AND_PREVIEWS_ARE_ISOLATED',async()=>{
  await history();await b.page.goto(base+'/student/ai-chats');await b.page.locator('main').waitFor();await b.page.getByRole('status',{name:'Loading conversations',exact:true}).waitFor({state:'hidden'});await b.page.locator('article[data-conversation-id]').first().waitFor();const aIds=await a.page.locator('article[data-conversation-id]').evaluateAll(nodes=>nodes.map(e=>e.dataset.conversationId)),bIds=await b.page.locator('article[data-conversation-id]').evaluateAll(nodes=>nodes.map(e=>e.dataset.conversationId));ensure(aIds.every(id=>!bIds.includes(id)),'CROSS_ACCOUNT_HISTORY_LEAK')
 })
 await test('REAL_ASK_AI_CREATES_ONE_SUBJECT_BOUND_SESSION_AND_RECENT_LINK',async()=>{
  await overview();const target=a.page.locator(`article[data-subject-id="${f.subject}"]`);const response=a.page.waitForResponse(r=>r.url()===base+'/api/chat-sessions'&&r.request().method()==='POST');await target.getByRole('button',{name:/^Ask AI about /}).click();const r=await response,data=await r.json();ensure(r.status()===201&&data.subject_id===f.subject&&data.student_id===env.ACCEPTANCE_STUDENT_A_ID,'SUBJECT_SESSION_MISMATCH');await a.page.waitForURL(base+'/student/chat/'+data.id);await a.page.locator('form textarea').waitFor();report.createdSession=data.id;await a.page.getByRole('navigation',{name:'Recent AI conversations',exact:true}).locator(`a[href="/student/chat/${data.id}"]`).waitFor()
 })
 for(const [label,value] of [['STUDENT_A',a],['STUDENT_B',b]])await test(label+'_NO_UNEXPECTED_PAGE_ERRORS',async()=>ensure(value.diag.pageErrors===0,'PAGE_ERROR'))
 report.results.push({name:'LIVE_DESTRUCTIVE_SUBMISSIONS',status:'SKIPPED',reason:'ALL_BROWSER_DELETE_REQUESTS_INTERCEPTED; NO_LIVE_DELETE_FORWARDED'},{name:'PHYSICAL_MOBILE_AND_AT',status:'UNVERIFIED',reason:'DESKTOP_CHROME_ONLY'})
}catch{report.results.push({name:'STUDENT_SUITE_COMPLETION',status:'BLOCKED',reason:'BROWSER_OPERATION_FAILED'})}
finally{for(const context of contexts)await context.close();await browser.close();report.finishedAt=new Date().toISOString();save();console.log('STUDENT_COUNTS: '+JSON.stringify(report.counts));process.exitCode=report.counts.FAIL||report.counts.BLOCKED?1:0}
