// Authorized Stage 1/2 browser-only acceptance. No trace/HAR/storage-state output,
// account creation, destructive actions, migrations, model calls or DB fixtures.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { acceptanceEnv, approvedUrl } from './helpers/acceptance-config.mjs'
const {chromium}=await import(pathToFileURL(process.env.ACCEPTANCE_PLAYWRIGHT_MODULE || '/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'))
const env=acceptanceEnv(), base='http://localhost:3000', api=JSON.parse(readFileSync('docs/PHASE1B_LIVE_RESULTS.json','utf8'))
if(env.ACCEPTANCE_STAGING_CONFIRMED!=='true'||env.ACCEPTANCE_BASE_URL!==base||env.ACCEPTANCE_PROJECT_URL!==approvedUrl||api.counts.FAIL||api.counts.BLOCKED)throw Error('APPROVED_TARGET_OR_FIXTURE_MISMATCH')
const focus=process.env.ACCEPTANCE_BROWSER_FOCUS
const focused=focus==='keyboard'
const stressOnly=focus==='stress'
const output=focused?'docs/STAGE1_2_BROWSER_KEYBOARD_RETEST.json':stressOnly?'docs/STAGE1_2_BROWSER_STRESS_RETEST.json':'docs/STAGE1_2_BROWSER_RESULTS.json', shots='docs/screenshots/stage1-2/latest'
if(!focused&&!stressOnly&&existsSync(output)&&!existsSync('docs/STAGE1_2_BROWSER_INITIAL_RESULTS.json'))copyFileSync(output,'docs/STAGE1_2_BROWSER_INITIAL_RESULTS.json')
mkdirSync(shots,{recursive:true})
const report={startedAt:new Date().toISOString(),target:base,engine:'isolated installed Chrome via temporary Playwright; no normal profile',buildId:readFileSync('.next/BUILD_ID','utf8').trim(),results:[],measurements:[],screenshots:[],diagnostics:[],limitations:['Real iOS/Android keyboard, safe areas and assistive-technology hardware are not emulated by desktop Chrome.','Read flags may be updated by the existing messaging hook; no test messages or knowledge records are written.']}
function save(){report.counts=report.results.reduce((c,r)=>(c[r.status]=(c[r.status]||0)+1,c),{PASS:0,FAIL:0,BLOCKED:0,SKIPPED:0});writeFileSync(output,JSON.stringify(report,null,2)+'\n')}
function ensure(v,code){if(!v)throw Error(code)}
async function test(name,fn){try{await fn();report.results.push({name,status:'PASS'});console.log(`${name}: PASS`);save();return true}catch(e){report.results.push({name,status:'FAIL',reason:/^[A-Z0-9_]+$/.test(e.message)?e.message:'BROWSER_OPERATION_FAILED'});console.log(`${name}: FAIL`);save();return false}}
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
async function loaded(page,path){
 await page.goto(base+path,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.readyState==='complete');
 if(path.startsWith('/student')||path.startsWith('/teacher'))await page.locator('main').waitFor()
 await page.getByRole('status',{name:'Loading',exact:true}).waitFor({state:'hidden'})
 if(/\/messages\/.+|\/chat\/.+/.test(path))await page.locator('form textarea').waitFor()
 if(path==='/teacher/subjects')await page.locator('a[href="/teacher/subjects/'+api.fixtures.subject+'"]').waitFor()
 if(path==='/student/ai-chats')await page.locator('a[href="/student/chat/'+api.fixtures.sessionA+'"]').waitFor()
 if(path==='/teacher/messages'||path==='/student/messages')await page.locator('a[href="'+path+'/'+api.fixtures.conversation+'"]').waitFor()
 if(path==='/student')await page.getByText('Synthetic acceptance fixture updated.',{exact:true}).first().waitFor()
 await page.evaluate(()=>document.fonts.ready)
 // Allow layout effects and the final data render to commit, without waiting on
 // persistent Realtime sockets or collecting any request headers/payloads.
 await page.waitForTimeout(200)
 ensure(new URL(page.url()).pathname===path,'UNEXPECTED_ROUTE')
}
async function capture(page,key,width){const file=`${key}-${width}.png`;await page.screenshot({path:`${shots}/${file}`,fullPage:true,animations:'disabled'});report.screenshots.push({file:`screenshots/stage1-2/latest/${file}`,width,height:page.viewportSize().height,sha256:createHash('sha256').update(readFileSync(`${shots}/${file}`)).digest('hex')})}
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
const fixture=api.fixtures
const allRoutes=[['landing','PUBLIC','/'],['login','PUBLIC','/login'],['register','PUBLIC','/register'],['student-dashboard','STUDENT_A','/student'],['student-ai-history','STUDENT_A','/student/ai-chats'],['student-ai-thread','STUDENT_A',`/student/chat/${fixture.sessionA}`],['student-inbox','STUDENT_A','/student/messages'],['student-message','STUDENT_A',`/student/messages/${fixture.conversation}`],['teacher-dashboard','TEACHER_A','/teacher'],['teacher-subjects','TEACHER_A','/teacher/subjects'],['teacher-subject-detail','TEACHER_A',`/teacher/subjects/${fixture.subject}`],['teacher-inbox','TEACHER_A','/teacher/messages'],['teacher-message','TEACHER_A',`/teacher/messages/${fixture.conversation}`]]
const routes=focused?[]:stressOnly?allRoutes.filter(([key])=>['student-message','teacher-message','student-ai-thread'].includes(key)):allRoutes
const actors={}
try{
 for(const label of (focused?['TEACHER_A']:stressOnly?['STUDENT_A','TEACHER_A']:['PUBLIC','STUDENT_A','TEACHER_A','TEACHER_B']))await test(`${label}_BROWSER_SESSION`,async()=>{actors[label]=await actor(label)})
 const teacher=actors.TEACHER_A?.page,other=actors.TEACHER_B?.page
 if(teacher&&!focused&&!stressOnly)await test('TEACHER_A_OWNER_CONTROLS',async()=>{await loaded(teacher,`/teacher/subjects/${fixture.subject}`);await teacher.getByRole('button',{name:'Add Info',exact:true}).waitFor();await teacher.getByRole('button',{name:/^Edit information /}).waitFor();await teacher.getByRole('button',{name:/^Delete information /}).waitFor();await capture(teacher,'owner-controls',1440)})
 if(other)await test('TEACHER_B_READ_ONLY_NO_MUTATION_AFFORDANCES',async()=>{await loaded(other,`/teacher/subjects/${fixture.subject}`);await other.getByText('This course information is read-only for your account.').waitFor();ensure(await other.getByRole('button',{name:/^(Add Info|Edit information |Delete information )/}).count()===0,'UNAUTHORIZED_OWNERSHIP_CONTROL');ensure(await other.locator('dialog[open]').count()===0,'UNAUTHORIZED_EDIT_DIALOG');await capture(other,'non-owner-readonly',1440)})
 if(teacher&&!focused&&!stressOnly)await test('DIALOG_FOCUS_TRAP_ESCAPE_AND_RESTORE',async()=>{
  const trigger=teacher.getByRole('button',{name:'Add Info',exact:true});await trigger.click();const dialog=teacher.getByRole('dialog',{name:'Add Information',exact:true});await dialog.waitFor();ensure(await teacher.getByLabel('Title',{exact:true}).evaluate(e=>e===document.activeElement),'DIALOG_INITIAL_FOCUS')
  await dialog.getByRole('button',{name:'Close Add Information'}).focus();await teacher.keyboard.press('Shift+Tab');ensure(await dialog.getByRole('button',{name:'Add Info',exact:true}).evaluate(e=>e===document.activeElement),'DIALOG_BACKWARD_WRAP');await teacher.keyboard.press('Tab');ensure(await dialog.getByRole('button',{name:'Close Add Information'}).evaluate(e=>e===document.activeElement),'DIALOG_FORWARD_WRAP')
  for(let i=0;i<18;i++){await teacher.keyboard.press('Tab');ensure(await dialog.evaluate(e=>e.contains(document.activeElement)),'DIALOG_FOCUS_ESCAPED')}
  await capture(teacher,'information-dialog-keyboard',1440);await teacher.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});ensure(await trigger.evaluate(e=>e===document.activeElement),'DIALOG_FOCUS_NOT_RESTORED')
 })
 if(teacher&&!focused&&!stressOnly)await test('TEACHER_A_EDIT_DIALOG_REMAINS_AVAILABLE',async()=>{
  const edit=teacher.getByRole('button',{name:/^Edit information /});await edit.click();const dialog=teacher.getByRole('dialog',{name:'Edit Information',exact:true});await dialog.waitFor();await teacher.getByLabel('Content',{exact:true}).waitFor();await teacher.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});ensure(await edit.evaluate(e=>e===document.activeElement),'EDIT_FOCUS_NOT_RESTORED')
 })
 if(teacher&&!stressOnly)await test('KEYBOARD_CARD_LINK_AND_RENDERED_CONTRAST',async()=>{
  await loaded(teacher,'/teacher');const card=teacher.locator('main').getByRole('link',{name:'Subjects',exact:true});await card.focus();await teacher.keyboard.press('Shift+Tab');await teacher.keyboard.press('Tab');ensure(await card.evaluate(e=>e===document.activeElement),'CARD_NOT_KEYBOARD_REACHABLE')
  const colors=await teacher.evaluate(()=>{const e=document.activeElement,s=getComputedStyle(e),root=getComputedStyle(document.documentElement);return {outlineWidth:parseFloat(s.outlineWidth),outlineColor:s.outlineColor,primary:root.getPropertyValue('--ui-primary').trim(),foreground:root.getPropertyValue('--ui-on-primary').trim(),muted:root.getPropertyValue('--ui-muted').trim(),panel:root.getPropertyValue('--ui-panel').trim(),background:root.getPropertyValue('--ui-background').trim()}})
  function lum(hex){if(hex.length===4)hex='#'+[...hex.slice(1)].map(x=>x+x).join('');const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c.reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)}
  const ratio=(a,b)=>{const x=[lum(a),lum(b)].sort((a,b)=>a-b);return (x[1]+.05)/(x[0]+.05)}
  report.renderedContrast={...colors,primaryRatio:ratio(colors.primary,colors.foreground),mutedRatio:ratio(colors.muted,colors.panel)}
  ensure(colors.outlineWidth>=2,'MISSING_VISIBLE_KEYBOARD_FOCUS');ensure(report.renderedContrast.primaryRatio>=4.5&&report.renderedContrast.mutedRatio>=4.5,'RENDERED_TOKEN_CONTRAST');await capture(teacher,'keyboard-card-focus',1440)
 })
 if(teacher&&!focused&&!stressOnly)await test('MOBILE_DRAWER_FOCUS_TRAP_ESCAPE_AND_RESTORE',async()=>{
  await teacher.setViewportSize({width:390,height:844});const trigger=teacher.getByRole('button',{name:'Open menu',exact:true});await trigger.click();const drawer=teacher.getByRole('dialog',{name:'Navigation',exact:true});await drawer.waitFor();const close=drawer.getByRole('button',{name:'Close navigation',exact:true});await close.focus();await teacher.keyboard.press('Shift+Tab');ensure(await drawer.getByRole('button',{name:'Sign Out',exact:true}).evaluate(e=>e===document.activeElement),'DRAWER_BACKWARD_WRAP');await teacher.keyboard.press('Tab');ensure(await close.evaluate(e=>e===document.activeElement),'DRAWER_FORWARD_WRAP');await capture(teacher,'mobile-drawer-keyboard',390);await teacher.keyboard.press('Escape');await drawer.waitFor({state:'hidden'});ensure(await trigger.evaluate(e=>e===document.activeElement),'DRAWER_FOCUS_NOT_RESTORED')
 })
 for(const [key,label,path] of (stressOnly?[]:routes)){const page=actors[label]?.page;if(!page){report.results.push({name:`${key}_RESPONSIVE`,status:'BLOCKED',reason:'BROWSER_SESSION_UNAVAILABLE'});continue}
  for(const width of [320,390,768,1024,1440])await test(`${key}_${width}`,async()=>{await page.setViewportSize({width,height:900});await loaded(page,path);await measure(page,path,width);if([320,390,1440].includes(width))await capture(page,key,width)})
 }
 for(const [key,label,path] of routes.filter(([key])=>['student-message','teacher-message','student-ai-thread'].includes(key))){const page=actors[label]?.page;if(!page)continue
  for(const width of [320,390,768,1024,1440])await test(`${key}_LONG_TEXT_${width}`,async()=>{
   await page.setViewportSize({width,height:844});await loaded(page,path);await page.locator('form textarea').fill('AcademicIdentifier'.repeat(12)+' ภาษาไทย မြန်မာစာ\nSecond line; local draft only.')
   await page.evaluate(()=>{for(const e of document.querySelectorAll('.chat-thread-shell p[dir="auto"],.chat-thread-shell [class*="rounded-md"]')){if(e.textContent.trim())e.textContent='LongIdentifier'.repeat(20)+' ภาษาไทย မြန်မာစာ'}})
   await measure(page,path,width,'long-local-draft-and-rendered-text');if(width===320||width===390)await capture(page,key+'-long-text',width)
   await page.setViewportSize({width,height:500});await page.waitForFunction(()=>Math.abs(document.querySelector('.chat-thread-shell').getBoundingClientRect().bottom-innerHeight)<=1);await measure(page,path,width,'reduced-viewport-height');await page.locator('form textarea').fill('')
  })
 }
 if(teacher&&!focused&&!stressOnly)for(const width of [320,390,768,1024,1440])await test('OWNER_SUBJECT_LONG_IDENTIFIERS_'+width,async()=>{
  const path='/teacher/subjects/'+fixture.subject;await teacher.setViewportSize({width,height:900});await loaded(teacher,path);await teacher.evaluate(()=>{for(const e of document.querySelectorAll('main h2,main h4,main p.whitespace-pre-wrap'))e.textContent='LongAcademicIdentifier'.repeat(20)+' ภาษาไทย မြန်မာစာ'});await measure(teacher,path,width,'long-rendered-subject-and-information');if(width===320)await capture(teacher,'owner-subject-long-text',width)
 })
 for(const [label,{diag}] of Object.entries(actors))await test(`${label}_RUNTIME_DIAGNOSTICS`,async()=>{ensure(diag.pageErrors===0,'BROWSER_PAGE_ERRORS');ensure(diag.consoleErrors===0,'BROWSER_CONSOLE_ERRORS');ensure(diag.httpErrors.length===0,'HTTP_ERROR_RESPONSES');ensure(diag.failedRequests.length===0,'FAILED_BROWSER_REQUESTS')})
 report.results.push({name:'REAL_MOBILE_OS_KEYBOARD_AND_SCREEN_READER',status:'UNVERIFIED',reason:'DESKTOP_CHROME_EMULATION_ONLY'})
 report.results.push({name:'DESTRUCTIVE_BROWSER_ACTIONS',status:'SKIPPED',reason:'NO_RECORD_DELETION_AUTHORIZED'})
}catch{report.results.push({name:'BROWSER_SUITE_COMPLETION',status:'BLOCKED',reason:'BROWSER_OPERATION_FAILED'})}
finally{for(const c of contexts)await c.close();await browser.close();report.finishedAt=new Date().toISOString();save();console.log('BROWSER_COUNTS: '+JSON.stringify(report.counts));process.exitCode=report.counts.FAIL||report.counts.BLOCKED?1:0}
