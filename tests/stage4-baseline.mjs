import {chromium} from '/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'
import {acceptanceEnv,approvedUrl} from './helpers/acceptance-config.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const env=acceptanceEnv();if(env.ACCEPTANCE_PROJECT_URL!==approvedUrl||env.ACCEPTANCE_BASE_URL!=='http://localhost:3000')throw Error('TARGET_MISMATCH')
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true}),context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),page=await context.newPage()
const report={capturedAt:new Date().toISOString(),previewRequests:0,maxConcurrentPreviews:0,previewRows:[],historyRows:0,historyLoads:4},pending=new Set()
function preview(r){const u=new URL(r.url());return u.pathname.endsWith('/rest/v1/ai_messages')&&u.searchParams.get('limit')==='1'}
page.on('request',r=>{if(preview(r)){pending.add(r);report.previewRequests++;report.maxConcurrentPreviews=Math.max(report.maxConcurrentPreviews,pending.size)}})
page.on('requestfinished',r=>pending.delete(r));page.on('requestfailed',r=>pending.delete(r))
page.on('response',async r=>{if(preview(r.request()))try{const data=await r.json();if(Array.isArray(data))report.previewRows.push(data.length)}catch{}})
try{
 mkdirSync('docs/screenshots/stage4',{recursive:true});await page.goto('http://localhost:3000/login');await page.getByLabel('Email',{exact:true}).fill(env.ACCEPTANCE_STUDENT_A_EMAIL);await page.getByLabel('Password',{exact:true}).fill(env.ACCEPTANCE_STUDENT_A_PASSWORD);await page.getByRole('button',{name:'Sign In',exact:true}).click();await page.waitForURL('http://localhost:3000/student')
 const start=Date.now();await page.goto('http://localhost:3000/student/ai-chats');await page.getByRole('status',{name:'Loading',exact:true}).waitFor({state:'hidden'});report.historyRows=await page.locator('main a[href^="/student/chat/"]').count();report.loadMs=Date.now()-start
 for(const [key,path] of [['overview','/student'],['history','/student/ai-chats']])for(const width of [390,768,1440]){await page.setViewportSize({width,height:900});await page.goto('http://localhost:3000'+path);await page.getByRole('status',{name:'Loading',exact:true}).waitFor({state:'hidden'});await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`docs/screenshots/stage4/before-${key}-${width}.png`,fullPage:true,animations:'disabled'})}
 // Counters cover four full history loads: measurement plus three screenshot widths.
 writeFileSync('docs/STAGE4_PERFORMANCE_BEFORE.json',JSON.stringify(report,null,2)+'\n');console.log('BASELINE_CAPTURED')
}catch{console.log('BASELINE_BLOCKED');process.exitCode=1}finally{await context.close();await browser.close()}
