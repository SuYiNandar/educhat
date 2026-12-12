import {chromium} from '/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'
import {acceptanceEnv,approvedUrl} from './helpers/acceptance-config.mjs'
import {writeFileSync} from 'node:fs'
const env=acceptanceEnv();if(env.ACCEPTANCE_PROJECT_URL!==approvedUrl)throw Error('TARGET_MISMATCH')
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true}),context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage()
const report={measuredAt:new Date().toISOString(),samples:[]}
try{
 await page.goto('http://localhost:3000/login');await page.getByLabel('Email',{exact:true}).fill(env.ACCEPTANCE_STUDENT_A_EMAIL);await page.getByLabel('Password',{exact:true}).fill(env.ACCEPTANCE_STUDENT_A_PASSWORD);await page.getByRole('button',{name:'Sign In',exact:true}).click();await page.waitForURL('http://localhost:3000/student')
 for(const width of [1440,390,768,1440]){
  await page.setViewportSize({width,height:900});const pending=new Set(),sample={width,requests:0,maxConcurrent:0,rows:0,limits:[],messageRows:[]}
  const isPreview=r=>{const u=new URL(r.url());return u.pathname.endsWith('/rest/v1/ai_messages')&&u.searchParams.get('limit')==='1'}
  const onRequest=r=>{if(isPreview(r)){pending.add(r);sample.requests++;sample.maxConcurrent=Math.max(sample.maxConcurrent,pending.size);sample.limits.push(1)}}
  const onDone=r=>pending.delete(r),onResponse=async r=>{if(isPreview(r.request()))try{sample.messageRows.push((await r.json()).length)}catch{}}
  page.on('request',onRequest);page.on('requestfinished',onDone);page.on('requestfailed',onDone);page.on('response',onResponse)
  const start=Date.now();await page.goto('http://localhost:3000/student/ai-chats');await page.getByRole('status',{name:'Loading conversations',exact:true}).waitFor({state:'hidden'});await page.locator('main article[data-conversation-id]').first().waitFor();sample.rows=await page.locator('main article[data-conversation-id]').count();sample.loadMs=Date.now()-start
  report.samples.push(sample);page.off('request',onRequest);page.off('requestfinished',onDone);page.off('requestfailed',onDone);page.off('response',onResponse)
 }
 report.pass=report.samples.every(x=>x.maxConcurrent<=4&&x.rows<=20&&x.requests===x.rows&&x.messageRows.every(n=>n<=1));writeFileSync('docs/STAGE4_PERFORMANCE_AFTER.json',JSON.stringify(report,null,2)+'\n');console.log('HISTORY_PERFORMANCE: '+(report.pass?'PASS':'FAIL'));if(!report.pass)process.exitCode=1
}catch{console.log('HISTORY_PERFORMANCE: BLOCKED');process.exitCode=1}finally{await context.close();await browser.close()}
