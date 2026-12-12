import{protectRetainedRecords}from'./helpers/stage91-readonly.mjs'
// Authorized Stage 4 integration browser acceptance. No trace/HAR/storage-state output,
// account creation, destructive actions, migrations, model calls or DB fixtures.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { acceptanceEnv, approvedUrl } from './helpers/acceptance-config.mjs'
const {chromium}=await import(pathToFileURL(process.env.ACCEPTANCE_PLAYWRIGHT_MODULE || '/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'))
const env=acceptanceEnv(), base='http://localhost:3000', api=JSON.parse(readFileSync(existsSync('docs/STAGE4_API_RESULTS.json')?'docs/STAGE4_API_RESULTS.json':'docs/PHASE1B_LIVE_RESULTS.json','utf8'))
if(env.ACCEPTANCE_STAGING_CONFIRMED!=='true'||env.ACCEPTANCE_BASE_URL!==base||env.ACCEPTANCE_PROJECT_URL!==approvedUrl||api.counts.FAIL||api.counts.BLOCKED)throw Error('APPROVED_TARGET_OR_FIXTURE_MISMATCH')
const output=process.env.BROWSER_REPORT||'docs/STAGE4_BROWSER_RESULTS.json',shots=process.env.BROWSER_SHOTS||'docs/screenshots/stage4'
mkdirSync(shots,{recursive:true})
const archive=process.env.BROWSER_REPORT?output.replace(/\.json$/,'.initial.json'):'docs/STAGE4_BROWSER_INITIAL_RESULTS.json'
if(existsSync(output)&&!existsSync(archive))copyFileSync(output,archive)
const report={startedAt:new Date().toISOString(),target:base,buildId:readFileSync('.next/BUILD_ID','utf8').trim(),results:[],measurements:[],screenshots:[],diagnostics:[],contrast:[]}
function save(){report.counts=report.results.reduce((c,r)=>(c[r.status]=(c[r.status]||0)+1,c),{PASS:0,FAIL:0,BLOCKED:0,SKIPPED:0,UNVERIFIED:0});writeFileSync(output,JSON.stringify(report,null,2)+'\n')}
function ensure(v,code){if(!v)throw Error(code)}
async function test(name,fn){try{await fn();report.results.push({name,status:'PASS'});console.log(name+': PASS');save();return true}catch(e){report.results.push({name,status:'FAIL',reason:/^[A-Z0-9_]+$/.test(e.message)?e.message:'BROWSER_OPERATION_FAILED'});console.log(name+': FAIL');save();return false}}
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true})
const contexts=[]
async function actor(label){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});contexts.push(context)
 const page=await context.newPage();await protectRetainedRecords(page);page.setDefaultTimeout(20000)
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
 await page.waitForFunction(()=>[...document.querySelectorAll('[role="status"][aria-label="Loading"]')].every(e=>!e.getClientRects().length))
 if(/\/messages\/.+|\/chat\/.+/.test(path))await page.locator('form textarea').waitFor()
 if(path==='/teacher/subjects')await page.locator('main a[href="/teacher/subjects/'+api.fixtures.subject+'"]').waitFor()
 if(path==='/student/ai-chats'){
  const target=page.locator('main a[href="/student/chat/'+api.fixtures.sessionA+'"]')
  await page.locator('[data-conversation-id]').first().waitFor()
  // Retained acceptance records can move this historical fixture past page one.
  // Exercise the actual bounded Load more workflow instead of assuming its rank.
  for(let attempt=0;attempt<5&&await target.count()===0;attempt++){
   const more=page.getByRole('button',{name:'Load more conversations',exact:true})
   if(!await more.count())break
   const before=await page.locator('[data-conversation-id]').count()
   await more.click()
   await page.waitForFunction(before=>document.querySelectorAll('[data-conversation-id]').length>before,before)
  }
  await target.waitFor()
 }
 if(path==='/teacher/messages'||path==='/student/messages')await page.locator('main a[href="'+path+'/'+api.fixtures.conversation+'"]').waitFor()
 if(path==='/student')await page.getByText('Synthetic acceptance fixture updated.',{exact:true}).first().waitFor()
 await page.evaluate(()=>document.fonts.ready)
 // Allow layout effects and the final data render to commit, without waiting on
 // persistent Realtime sockets or collecting any request headers/payloads.
 await page.waitForTimeout(200)
 ensure(new URL(page.url()).pathname===path,'UNEXPECTED_ROUTE')
}
async function capture(page,key,width){const file=`${key}-${width}.png`;await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.screenshot({path:`${shots}/${file}`,fullPage:false,animations:'disabled'});report.screenshots.push({file:`${shots.replace(/^docs\//,'')}/${file}`,width,height:page.viewportSize().height,sha256:createHash('sha256').update(readFileSync(`${shots}/${file}`)).digest('hex')})}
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
const f=api.fixtures
const routes=[['landing','PUBLIC','/'],['login','PUBLIC','/login'],['register','PUBLIC','/register'],['student-overview','STUDENT_A','/student'],['student-history','STUDENT_A','/student/ai-chats'],['student-ai','STUDENT_A',`/student/chat/${f.sessionA}`],['student-inbox','STUDENT_A','/student/messages'],['student-message','STUDENT_A',`/student/messages/${f.conversation}`],['teacher-overview','TEACHER_A','/teacher'],['teacher-subjects','TEACHER_A','/teacher/subjects'],['teacher-subject','TEACHER_A',`/teacher/subjects/${f.subject}`],['teacher-inbox','TEACHER_A','/teacher/messages'],['teacher-message','TEACHER_A',`/teacher/messages/${f.conversation}`]]
async function preference(context,theme,collapsed=false){await context.addCookies([{name:'educhat-theme',value:theme,url:base},{name:'educhat-sidebar',value:collapsed?'collapsed':'expanded',url:base}])}
function ratio(a,b){function l(rgb){const c=rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c.reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0)}const x=[l(a),l(b)].sort((a,b)=>a-b);return (x[1]+.05)/(x[0]+.05)}
async function themeContrast(page,theme){
 const pairs=await page.evaluate(()=>{
  const elements=[document.querySelector('[data-sidebar-mode] nav a'),document.querySelector('main p.text-text-light'),document.querySelector('main .bg-primary'),document.querySelector('main .bg-white'),document.querySelector('main input'),document.querySelector('main textarea')].filter(Boolean)
  return elements.map(e=>{const s=getComputedStyle(e);let node=e,bg=s.backgroundColor;while(bg==='rgba(0, 0, 0, 0)'&&node.parentElement){node=node.parentElement;bg=getComputedStyle(node).backgroundColor}return{tag:e.tagName,foreground:s.color,background:bg}})
 })
 for(const pair of pairs){const value=ratio(pair.foreground,pair.background);report.contrast.push({theme,...pair,ratio:value});ensure(value>=4.5,'RENDERED_TEXT_CONTRAST')}
}
const actors={}
try{
 for(const label of ['PUBLIC','STUDENT_A','TEACHER_A','TEACHER_B'])await test(label+'_AUTHENTICATION',async()=>{actors[label]=await actor(label)})
 for(const theme of ['light','dark'])for(const [key,label,path] of routes){if(theme==='dark'&&label==='PUBLIC')continue;const a=actors[label];if(!a){report.results.push({name:key+'_ROUTES',status:'BLOCKED'});continue}
  await preference(a.context,theme)
  for(const width of [320,390,768,1024,1440])await test(`${key}_${theme}_${width}`,async()=>{
   await a.page.setViewportSize({width,height:900});await loaded(a.page,path);await measure(a.page,path,width,theme+'-expanded')
   if(label!=='PUBLIC'){
    ensure(await a.page.getByRole('heading',{level:1}).count()===1,'SHELL_PAGE_HEADING')
    const nav=a.page.locator('aside:visible nav[aria-label$=" navigation"]')
    if(width>=1024)ensure(await nav.locator('[aria-current="page"]').count()===1,'ACTIVE_NAVIGATION_STATE')
    if(width===1440)await themeContrast(a.page,theme)
   }
   if(theme==='light'&&[390,768,1440].includes(width)||theme==='dark'&&[390,1440].includes(width))await capture(a.page,key+'-'+theme,width)
  })
 }
 for(const theme of ['light','dark'])for(const [key,label,path] of routes.filter(([,label])=>label!=='PUBLIC')){
  const a=actors[label];if(!a)continue;await preference(a.context,theme,true)
  for(const width of [1024,1440])await test(`${key}_${theme}_collapsed_${width}`,async()=>{await a.page.setViewportSize({width,height:900});await loaded(a.page,path);await a.page.locator('[data-sidebar-mode="collapsed"]:visible').waitFor();await measure(a.page,path,width,theme+'-collapsed');if(width===1440&&(theme==='light'||key==='teacher-overview'))await capture(a.page,key+'-'+theme+'-collapsed',width)})
 }
 for(const label of ['STUDENT_A','TEACHER_A']){
  const a=actors[label];if(!a)continue;const {page,context}=a,home=label.startsWith('TEACHER')?'/teacher':'/student'
  await test(label+'_COLLAPSE_TOOLTIPS_PERSISTENCE',async()=>{
   await preference(context,'light');await page.setViewportSize({width:1440,height:900});await loaded(page,home);await page.getByRole('button',{name:'Collapse sidebar',exact:true}).click();await page.locator('[data-sidebar-mode="collapsed"]:visible').waitFor();const nav=page.locator('aside:visible nav[aria-label$=" navigation"]');await nav.getByRole('link',{name:'Overview',exact:true}).focus();await page.getByRole('tooltip',{name:'Overview',exact:true}).waitFor();await page.keyboard.press('Escape');await page.getByRole('tooltip').waitFor({state:'hidden'});await page.reload();await page.getByRole('button',{name:'Expand sidebar',exact:true}).waitFor();await page.getByRole('button',{name:'Expand sidebar',exact:true}).click();await page.locator('[data-sidebar-mode="expanded"]:visible').waitFor()
  })
  await test(label+'_MOBILE_DRAWER_KEYBOARD_AND_ROUTE_CLOSE',async()=>{
   await page.setViewportSize({width:390,height:844});const trigger=page.getByRole('button',{name:'Open menu',exact:true});await trigger.click();const dialog=page.getByRole('dialog',{name:'Navigation',exact:true});const close=dialog.getByRole('button',{name:'Close navigation',exact:true});ensure(await close.evaluate(e=>e===document.activeElement),'DRAWER_INITIAL_FOCUS');await dialog.getByRole('link',{name:'EduChat overview',exact:true}).focus();await page.keyboard.press('Shift+Tab');ensure(await dialog.getByRole('button',{name:'Account menu',exact:true}).evaluate(e=>e===document.activeElement),'DRAWER_BACKWARD_WRAP');await page.keyboard.press('Tab');ensure(await dialog.getByRole('link',{name:'EduChat overview',exact:true}).evaluate(e=>e===document.activeElement),'DRAWER_FORWARD_WRAP');for(let i=0;i<18;i++){await page.keyboard.press('Tab');ensure(await dialog.evaluate(e=>e.contains(document.activeElement)),'DRAWER_FOCUS_ESCAPED')}await capture(page,label.toLowerCase()+'-drawer',390);await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});ensure(await trigger.evaluate(e=>e===document.activeElement),'DRAWER_FOCUS_RESTORE');await trigger.click();await dialog.getByRole('link',{name:label.startsWith('TEACHER')?'My subjects':'AI conversations',exact:true}).click();await dialog.waitFor({state:'hidden'});await page.waitForURL(base+home+(label.startsWith('TEACHER')?'/subjects':'/ai-chats'))
  })
  await test(label+'_THEME_MENU_SYSTEM_AND_PERSISTENCE',async()=>{
   await page.setViewportSize({width:1440,height:900});await loaded(page,home);const menu=page.locator('header').getByRole('button',{name:/^Appearance:/});await menu.click();await page.getByRole('menuitem',{name:'Dark',exact:true}).click();await page.locator('.workspace-theme[data-theme="dark"]').waitFor();await page.reload();await page.locator('.workspace-theme[data-theme="dark"]').waitFor();await themeContrast(page,'dark-persisted');await page.locator('header').getByRole('button',{name:/^Appearance:/}).click();await page.getByRole('menuitem',{name:'System',exact:true}).click();await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('.workspace-theme')).getPropertyValue('--ui-background').trim().toLowerCase()==='#0b1220');await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('.workspace-theme')).getPropertyValue('--ui-background').trim().toLowerCase()==='#f8f9fc');await page.reload();await page.locator('.workspace-theme[data-theme="system"]').waitFor()
  })
 }
 if(actors.TEACHER_A)await test('TEACHER_UNREAD_BADGE_MATCHES_AUTHORIZED_COUNT',async()=>{
  const {page,context}=actors.TEACHER_A;await preference(context,'light');await page.setViewportSize({width:1440,height:900});const response=page.waitForResponse(r=>{const u=new URL(r.url());return r.request().method()==='HEAD'&&u.pathname.endsWith('/rest/v1/direct_messages')&&(u.searchParams.get('select')||'').replace(/\s/g,'').startsWith('id,conversations!inner')});await loaded(page,'/teacher');const r=await response;const count=Number((await r.allHeaders())['content-range'].split('/')[1]);ensure(Number.isFinite(count),'UNREAD_COUNT_RESPONSE');const nav=page.locator('aside:visible nav[aria-label="teacher navigation"]');if(count>0)await nav.locator('[aria-label="'+count+' unread messages"]').waitFor();else ensure(await nav.locator('[aria-label$="unread messages"]').count()===0,'FALSE_UNREAD_BADGE');report.unreadCountVerified=count
 })
 if(actors.STUDENT_A)await test('RECENT_CONVERSATIONS_MATCH_OWN_AUTHORIZED_RESPONSE',async()=>{
  const {page,context}=actors.STUDENT_A;await preference(context,'light');await page.setViewportSize({width:1440,height:900});const pending=page.waitForResponse(r=>{const u=new URL(r.url());return u.pathname.endsWith('/rest/v1/ai_chat_sessions')&&(u.searchParams.get('select')||'').split(',').includes('title')&&u.searchParams.get('limit')==='3'&&u.searchParams.get('student_id')==='eq.'+env.ACCEPTANCE_STUDENT_A_ID});await loaded(page,'/student');const rows=await(await pending).json();const nav=page.getByRole('navigation',{name:'Recent AI conversations',exact:true});await nav.waitFor();const links=await nav.locator('a').evaluateAll(nodes=>nodes.map(e=>e.getAttribute('href')));ensure(links.length===rows.length&&links.every((href,i)=>href==='/student/chat/'+rows[i].id),'RECENT_DATA_MISMATCH');report.recentCountVerified=links.length
 })
 if(actors.STUDENT_A)await test('INDEPENDENT_MAIN_SCROLL_CONTAINMENT',async()=>{
  const {page,context}=actors.STUDENT_A;await preference(context,'light');await page.setViewportSize({width:390,height:500});await loaded(page,'/student');const positions=await page.evaluate(()=>{const main=document.querySelector('main'),header=document.querySelector('header');const top=header.getBoundingClientRect().top;main.scrollTop=main.scrollHeight;return {top,after:header.getBoundingClientRect().top,windowY:scrollY,mainY:main.scrollTop}});ensure(positions.windowY===0&&positions.mainY>0&&positions.after===positions.top,'SCROLL_ESCAPED_SHELL')
 })
 const teacher=actors.TEACHER_A,other=actors.TEACHER_B,student=actors.STUDENT_A
 if(teacher&&other)await test('OWNERSHIP_READ_ONLY_AND_DIALOG_RECHECK',async()=>{
  await preference(teacher.context,'dark');await teacher.page.setViewportSize({width:1440,height:900});await loaded(teacher.page,'/teacher/subjects/'+f.subject);const trigger=teacher.page.getByRole('button',{name:'Add Info',exact:true});await trigger.click();const dialog=teacher.page.getByRole('dialog',{name:'Add Information',exact:true});await dialog.waitFor();ensure(await teacher.page.getByLabel('Title',{exact:true}).evaluate(e=>e===document.activeElement),'DIALOG_INITIAL_FOCUS');const close=dialog.getByRole('button',{name:'Close Add Information'});await close.focus();await teacher.page.keyboard.press('Shift+Tab');ensure(await dialog.getByRole('button',{name:'Add Info',exact:true}).evaluate(e=>e===document.activeElement),'DIALOG_WRAP');await teacher.page.keyboard.press('Tab');ensure(await close.evaluate(e=>e===document.activeElement),'DIALOG_FORWARD_WRAP');await capture(teacher.page,'teacher-dark-dialog',1440);await teacher.page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});ensure(await trigger.evaluate(e=>e===document.activeElement),'DIALOG_FOCUS_RESTORE');await loaded(other.page,'/teacher/subjects/'+f.subject);await other.page.getByText('This course information is read-only for your account.').waitFor();ensure(await other.page.getByRole('button',{name:/^(Add Info|Edit information |Delete information )/}).count()===0,'OTHER_OWNER_CONTROLS');await capture(other.page,'teacher-read-only',1440)
 })
 if(student)await test('NEW_CHAT_STAYS_IN_SUBJECT_SELECTION_AND_HISTORY_PERSISTS',async()=>{
  await preference(student.context,'light');await student.page.setViewportSize({width:1440,height:900});await loaded(student.page,'/student/ai-chats');await student.page.getByRole('link',{name:'New chat — choose a subject',exact:true}).click();await student.page.waitForURL(base+'/student#student-subject-search');await student.page.locator('#student-subject-search').waitFor();await loaded(student.page,'/student/chat/'+f.sessionA);await student.page.locator('main').getByText('ORCHID-739',{exact:true}).waitFor();await student.page.reload();await student.page.locator('main').getByText('ORCHID-739',{exact:true}).waitFor()
 })
 for(const [key,label,path] of routes.filter(([key])=>['student-ai','student-message','teacher-message'].includes(key))){const a=actors[label];if(!a)continue;await preference(a.context,'dark')
  for(const width of [320,390,768,1024,1440])await test(key+'_STRESS_'+width,async()=>{await a.page.setViewportSize({width,height:844});await loaded(a.page,path);await a.page.locator('form textarea').fill('AcademicIdentifier'.repeat(20)+' ภาษาไทย မြန်မာစာ\nLocal draft only');await a.page.evaluate(()=>{for(const p of document.querySelectorAll('.chat-thread-shell p[dir="auto"]'))p.textContent='UnbrokenIdentifier'.repeat(20)+' ภาษาไทย မြန်မာစာ'});await measure(a.page,path,width,'dark-long-text');await a.page.setViewportSize({width,height:500});await a.page.waitForFunction(()=>Math.abs(document.querySelector('.chat-thread-shell').getBoundingClientRect().bottom-innerHeight)<=1);await measure(a.page,path,width,'dark-reduced-height');await a.page.locator('form textarea').fill('')})
 }
 for(const label of ['STUDENT_A','TEACHER_A'])if(actors[label])await test(label+'_ACCOUNT_MENU_LOGOUT',async()=>{const {page,context}=actors[label];await preference(context,'light');await page.setViewportSize({width:1440,height:900});await loaded(page,label.startsWith('TEACHER')?'/teacher':'/student');await page.locator('aside:visible').getByRole('button',{name:'Account menu',exact:true}).click();await capture(page,label.toLowerCase()+'-account-menu',1440);await page.getByRole('menuitem',{name:'Sign Out',exact:true}).click();await page.waitForURL(base+'/login');await page.goto(base+(label.startsWith('TEACHER')?'/teacher':'/student'));await page.waitForURL(base+'/login')})
 for(const [label,{diag}] of Object.entries(actors))await test(label+'_RUNTIME_DIAGNOSTICS',async()=>{ensure(diag.pageErrors===0,'PAGE_ERRORS');ensure(diag.consoleErrors===0,'CONSOLE_ERRORS');ensure(diag.httpErrors.length===0,'HTTP_ERRORS');ensure(diag.failedRequests.length===0,'FAILED_REQUESTS')})
 report.results.push({name:'DESTRUCTIVE_SUBMISSIONS',status:'SKIPPED',reason:'NO_DELETIONS_AUTHORIZED'},{name:'REAL_MOBILE_KEYBOARD_AND_AT_HARDWARE',status:'UNVERIFIED',reason:'DESKTOP_CHROME_EMULATION'})
}catch{report.results.push({name:'BROWSER_SUITE_COMPLETION',status:'BLOCKED',reason:'BROWSER_OPERATION_FAILED'})}
finally{for(const c of contexts)await c.close();await browser.close();report.finishedAt=new Date().toISOString();save();console.log('COUNTS: '+JSON.stringify(report.counts));process.exitCode=report.counts.FAIL||report.counts.BLOCKED?1:0}
