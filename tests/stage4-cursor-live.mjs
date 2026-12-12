// Read-only validation of the existing PostgREST timestamp/UUID cursor syntax.
import {createClient} from '@supabase/supabase-js'
import {acceptanceEnv,approvedUrl} from './helpers/acceptance-config.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const env=acceptanceEnv();if(env.ACCEPTANCE_PROJECT_URL!==approvedUrl)throw Error('TARGET_MISMATCH')
const client=createClient(approvedUrl,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
const titleExports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/student/titles.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:titleExports,Set});
const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/student/data.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Date,Promise,Number,Error,require:name=>{if(name==='@/lib/student/titles')return titleExports;throw Error('UNEXPECTED_IMPORT')}})
const report={checkedAt:new Date().toISOString(),status:'BLOCKED',readOnly:true}
try{
 const auth=await client.auth.signInWithPassword({email:env.ACCEPTANCE_STUDENT_A_EMAIL,password:env.ACCEPTANCE_STUDENT_A_PASSWORD});if(auth.error||auth.data.user.id!==env.ACCEPTANCE_STUDENT_A_ID)throw Error('AUTH_FAILED')
 const result=await client.from('ai_chat_sessions').select('id,updated_at').eq('student_id',auth.data.user.id).order('updated_at',{ascending:false}).order('id',{ascending:false}).limit(22);if(result.error||!result.data?.length)throw Error('READ_FAILED')
 const cursor=result.data[0],page=await exports.loadHistory(client,auth.data.user.id,cursor),expected=result.data.slice(1,21).map(x=>x.id)
 if(JSON.stringify(page.rows.map(x=>x.id))!==JSON.stringify(expected))throw Error('CURSOR_MISMATCH')
 report.status='PASS';report.comparedRows=expected.length;report.timestamp=cursor.updated_at;report.allRowsOwned=page.rows.every(x=>x.student_id===auth.data.user.id)
 console.log('LIVE_READ_ONLY_CURSOR: PASS')
}catch{console.log('LIVE_READ_ONLY_CURSOR: BLOCKED');process.exitCode=1}finally{await client.auth.signOut({scope:'local'});writeFileSync('docs/STAGE4_CURSOR_LIVE_RESULTS.json',JSON.stringify(report,null,2)+'\n')}
