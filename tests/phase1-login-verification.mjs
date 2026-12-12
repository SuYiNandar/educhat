// Non-mutating credential/target diagnostic; authentication sessions only.
// Never prints credential values, raw errors, emails or tokens.
import { createClient } from '@supabase/supabase-js'
import { writeFileSync } from 'node:fs'
import { acceptanceEnv, approvedUrl } from './helpers/acceptance-config.mjs'
const env=acceptanceEnv(),results=[]
function record(check,pass){results.push({check,status:pass?'PASS':'FAIL'});console.log(`${check}: ${pass?'PASS':'FAIL'}`)}
try {
 record('HARNESS_APPROVED_PROJECT',env.NEXT_PUBLIC_SUPABASE_URL===approvedUrl&&env.ACCEPTANCE_PROJECT_URL===approvedUrl)
 if(results.some(r=>r.status==='FAIL'))throw Error('TARGET_MISMATCH')
 const origin='http://localhost:3000'
 const response=await fetch(`${origin}/login`,{signal:AbortSignal.timeout(15000)})
 record('APP_LOGIN_HTTP_200',response.status===200)
 const html=await response.text()
 const sources=[...new Set([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match=>match[1]))]
 let urlFound=false,keyFound=false,otherProject=false
 for(const source of sources){
  const url=new URL(source,origin);if(url.origin!==origin)continue
  const chunk=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!chunk.ok)throw Error('CHUNK_FETCH')
  const text=await chunk.text();urlFound ||= text.includes(approvedUrl);keyFound ||= text.includes(env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  const projects=text.match(/https:\/\/[a-z0-9]{20}\.supabase\.co/g)||[]
  otherProject ||= projects.some(project=>project!==approvedUrl)
 }
 record('SERVED_BROWSER_BUNDLE_PROJECT_MATCH',urlFound&&!otherProject)
 record('SERVED_BROWSER_PUBLIC_KEY_MATCH',keyFound)
 if(!urlFound||!keyFound||otherProject)throw Error('BUNDLE_CONFIG_MISMATCH')
 for(const label of ['STUDENT_A','TEACHER_A','TEACHER_B']){
  const client=createClient(approvedUrl,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(20000)})}})
  try {
   const login=await client.auth.signInWithPassword({email:env[`ACCEPTANCE_${label}_EMAIL`],password:env[`ACCEPTANCE_${label}_PASSWORD`]})
   const valid=!login.error&&login.data.user?.id===env[`ACCEPTANCE_${label}_ID`]
   record(`${label}_STORED_CREDENTIAL_LOGIN`,valid)
   if(valid){
    const profile=await client.from('profiles').select('id,role').eq('id',login.data.user.id).single()
    record(`${label}_TRUSTED_ROLE`,!profile.error&&profile.data?.role===(label.startsWith('STUDENT')?'student':'teacher'))
   }
  }catch{record(`${label}_AUTH_TRANSPORT`,false)}
  finally {const logout=await client.auth.signOut({scope:'local'});record(`${label}_DIAGNOSTIC_LOGOUT`,!logout.error)}
 }
}catch{record('DIAGNOSTIC_COMPLETION',false)}
writeFileSync('docs/PHASE1B_LOGIN_VERIFICATION.json',JSON.stringify({checkedAt:new Date().toISOString(),target:{app:'http://localhost:3000',project:'botfwrnpemrhopjjqcjn'},results},null,2)+'\n')
process.exitCode=results.some(r=>r.status==='FAIL')?1:0
