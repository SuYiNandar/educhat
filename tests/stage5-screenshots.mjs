import{readFileSync,writeFileSync}from'node:fs'
import{pathToFileURL}from'node:url'
import{acceptanceEnv,approvedUrl}from'./helpers/acceptance-config.mjs'
const e=acceptanceEnv();if(e.ACCEPTANCE_PROJECT_URL!==approvedUrl)throw Error('TARGET_MISMATCH')
const {chromium}=await import(pathToFileURL('/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs')),browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true}),context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),files=[]
try{await page.goto('http://localhost:3000/login');await page.getByLabel('Email',{exact:true}).fill(e.ACCEPTANCE_STUDENT_A_EMAIL);await page.getByLabel('Password',{exact:true}).fill(e.ACCEPTANCE_STUDENT_A_PASSWORD);await page.getByRole('button',{name:'Sign In',exact:true}).click();await page.waitForURL('http://localhost:3000/student');
for(const [label,source]of [['after-baseline-chat','docs/STAGE4_TITLE_SYNC_RESULTS.json'],['after-live-chat','docs/STAGE5_LIVE_BROWSER.json']]){const id=JSON.parse(readFileSync(source,'utf8')).sessionId;
for(const width of [390,768,1440]){await page.setViewportSize({width,height:900});await page.goto('http://localhost:3000/student/chat/'+id);await page.locator('textarea').waitFor();await page.waitForFunction(()=>document.querySelector('form').getBoundingClientRect().bottom<=innerHeight+1);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const file=`docs/screenshots/stage5/${label}-${width}.png`;await page.screenshot({path:file,fullPage:false,animations:'disabled'});files.push(file)}}writeFileSync('docs/STAGE5_AFTER_SCREENSHOTS.json',JSON.stringify({files},null,2)+'\n')
}finally{await browser.close()}
