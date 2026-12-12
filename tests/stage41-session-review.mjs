// Auth-session diagnostics only, dedicated Student A. No accounts/records/settings changed.
import {createClient} from '@supabase/supabase-js'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {acceptanceEnv,approvedUrl} from './helpers/acceptance-config.mjs'
const env=acceptanceEnv();if(env.ACCEPTANCE_PROJECT_URL!==approvedUrl||env.ACCEPTANCE_BASE_URL!=='http://localhost:3000')throw Error('TARGET_MISMATCH')
const client=createClient(approvedUrl,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}),report={checkedAt:new Date().toISOString(),results:[],warnings:[],historicalWarningAttribution:'Unverified: original warning codes/timestamps not supplied'}
function ensure(v,c){if(!v)throw Error(c)}
async function test(name,fn){try{await fn();report.results.push({name,status:'PASS'})}catch(e){report.results.push({name,status:'FAIL',reason:/^[A-Z_]+$/.test(e.message)?e.message:'SESSION_CHECK_FAILED'})}}
let revokedToken
await test('FRESH_LOGIN_VALID_REFRESH_AND_IDENTITY',async()=>{const login=await client.auth.signInWithPassword({email:env.ACCEPTANCE_STUDENT_A_EMAIL,password:env.ACCEPTANCE_STUDENT_A_PASSWORD});ensure(!login.error&&login.data.user.id===env.ACCEPTANCE_STUDENT_A_ID,'LOGIN_FAILED');const refreshed=await client.auth.refreshSession();ensure(!refreshed.error&&!!refreshed.data.session,'VALID_REFRESH_FAILED');ensure((await client.auth.getUser()).data.user?.id===env.ACCEPTANCE_STUDENT_A_ID,'IDENTITY_FAILED');revokedToken=refreshed.data.session.refresh_token})
await test('LOCAL_LOGOUT_REVOKES_TEST_SESSION',async()=>{ensure(revokedToken,'NO_TEST_SESSION');const out=await client.auth.signOut({scope:'local'});ensure(!out.error,'LOGOUT_FAILED');ensure(!(await client.auth.getSession()).data.session,'SESSION_REMAINS')})
await test('REVOKED_REFRESH_IS_EXPECTED_REJECTION_NOT_REFRESH_LOOP',async()=>{ensure(revokedToken,'NO_TEST_SESSION');const r=await client.auth.refreshSession({refresh_token:revokedToken});report.warnings.push({scenario:'Deliberately reuse revoked dedicated test-session refresh token',code:r.error?.code,status:r.error?.status});ensure(!!r.error&&['refresh_token_not_found','session_not_found'].includes(r.error.code),'UNEXPECTED_REFRESH_OUTCOME');ensure(!(await client.auth.getSession()).data.session,'STALE_SESSION_RETAINED')})
await test('REPEATED_LOGOUT_AND_GETUSER_WHEN_SIGNED_OUT',async()=>{ensure(!(await client.auth.signOut({scope:'local'})).error,'REPEAT_LOGOUT_FAILED');const user=await client.auth.getUser();report.warnings.push({scenario:'getUser without any session',code:user.error?.name,status:user.error?.status});ensure(!user.data.user,'USER_REMAINS')})
const {chromium}=await import(pathToFileURL('/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'))
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true})
try{
 await test('BROWSER_LOGIN_LOGOUT_SECOND_TAB_PROTECTED_REDIRECT_AND_RELOGIN',async()=>{
  const context=await browser.newContext(),page=await context.newPage(),second=await context.newPage();let errors=0;page.on('pageerror',()=>errors++);second.on('pageerror',()=>errors++)
  async function login(){await page.goto('http://localhost:3000/login');await page.getByLabel('Email',{exact:true}).fill(env.ACCEPTANCE_STUDENT_A_EMAIL);await page.getByLabel('Password',{exact:true}).fill(env.ACCEPTANCE_STUDENT_A_PASSWORD);await page.getByRole('button',{name:'Sign In',exact:true}).click();await page.waitForURL('http://localhost:3000/student')}
  await login();await second.goto('http://localhost:3000/student/ai-chats');await page.locator('aside:visible').getByRole('button',{name:'Account menu',exact:true}).click();await page.getByRole('menuitem',{name:'Sign Out',exact:true}).click();await page.waitForURL('http://localhost:3000/login');await second.goto('http://localhost:3000/student/ai-chats');await second.waitForURL('http://localhost:3000/login');const denied=await context.request.get('http://localhost:3000/api/chat-sessions');ensure(denied.status()===401,'SIGNED_OUT_API_NOT_DENIED');await login();await page.reload();await page.waitForURL('http://localhost:3000/student');ensure(errors===0,'BROWSER_RUNTIME_ERROR');await context.close()
 })
}finally{await browser.close();await client.auth.signOut({scope:'local'});report.counts=report.results.reduce((a,r)=>(a[r.status]++,a),{PASS:0,FAIL:0});writeFileSync('docs/STAGE41_SESSION_REVIEW.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.counts));if(report.counts.FAIL)process.exitCode=1}
