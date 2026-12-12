// Focused retest of existing owned fixtures. No models, grants, migrations or deletes.
import {readFileSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {createServerClient} from '@supabase/ssr'
import {acceptanceEnv,adminClient,inspect,approvedUrl} from './helpers/acceptance-config.mjs'
import {subscribeReady,waitForEvent} from './helpers/realtime-subscription.mjs'
const env=acceptanceEnv(),accounts={},channels=[],results=[],fixtures={}
const report={startedAt:new Date().toISOString(),target:'botfwrnpemrhopjjqcjn',results,fixtures}
function record(name,ok){results.push({name,status:ok?'PASS':'FAIL'});console.log(`${name}: ${ok?'PASS':'FAIL'}`);if(!ok)throw Error('CHECK_FAILED')}
function data(result){if(result.error)throw Error('SDK_REQUEST_FAILED');return result.data}
try{
 if(env.ACCEPTANCE_STAGING_CONFIRMED!=='true'||env.ACCEPTANCE_PROJECT_URL!==approvedUrl)throw Error('TARGET_NOT_APPROVED')
 const {users}=await inspect(adminClient(env),env)
 for(const label of ['STUDENT_A','STUDENT_B','TEACHER_A','TEACHER_B']){
  const id=env[`ACCEPTANCE_${label}_ID`],user=users.find(user=>user.id===id)
  if(!user||user.app_metadata?.phase1_acceptance_marker!==env.ACCEPTANCE_FIXTURE_MARKER)throw Error('FIXTURE_NOT_OWNED')
  const jar=new Map(),client=createServerClient(approvedUrl,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:rows=>rows.forEach(({name,value})=>value?jar.set(name,value):jar.delete(name))}})
  accounts[label]={client,id};const login=data(await client.auth.signInWithPassword({email:env[`ACCEPTANCE_${label}_EMAIL`],password:env[`ACCEPTANCE_${label}_PASSWORD`]}));if(login.user.id!==id)throw Error('ACCOUNT_MISMATCH')
 }
 const prior=JSON.parse(readFileSync('docs/STAGE2_INITIAL_API_RESULTS.json','utf8'));const conversationId=prior.fixtures.conversation;fixtures.conversation=conversationId
 const sa=accounts.STUDENT_A.client,sb=accounts.STUDENT_B.client,ta=accounts.TEACHER_A.client,tb=accounts.TEACHER_B.client
 const conversation=data(await sa.from('conversations').select('id,student_id,teacher_id').eq('id',conversationId).single())
 record('EXISTING_SYNTHETIC_CONVERSATION_OWNERSHIP',conversation.student_id===accounts.STUDENT_A.id&&conversation.teacher_id===accounts.TEACHER_A.id)
 const subscriptions={}
 for(const [label,{client}] of Object.entries(accounts))subscriptions[label]=await subscribeReady(client,'direct_messages',`conversation_id=eq.${conversationId}`,channel=>channels.push([client,channel]))
 record('ALL_POSTGRES_SUBSCRIPTIONS_READY',true)
 const id=randomUUID(),row={id,conversation_id:conversationId,sender_id:accounts.STUDENT_A.id,content:'Stage 2 readiness retest: synthetic student message.'};fixtures.studentMessage=id
 data(await sa.from('direct_messages').insert(row).select('id').single())
 record('TEACHER_RLS_CAN_READ_STUDENT_MESSAGE',data(await ta.from('direct_messages').select('id').eq('id',id)).length===1)
 await waitForEvent(subscriptions.TEACHER_A,id);record('TEACHER_RECEIVES_POSTGRES_EVENT',true)
 const duplicate=await sa.from('direct_messages').insert(row).select('id');record('DUPLICATE_ID_REJECTED',duplicate.error?.code==='23505')
 const reply=randomUUID();fixtures.teacherMessage=reply;data(await ta.from('direct_messages').insert({id:reply,conversation_id:conversationId,sender_id:accounts.TEACHER_A.id,content:'Stage 2 readiness retest: synthetic teacher reply.'}).select('id').single())
 await waitForEvent(subscriptions.STUDENT_A,reply);record('STUDENT_RECEIVES_POSTGRES_EVENT',true)
 record('RECIPIENT_READ_STATUS',data(await ta.from('direct_messages').update({is_read:true}).eq('id',id).select('id')).length===1)
 record('UNRELATED_ACCOUNTS_HAVE_NO_ROWS',data(await sb.from('direct_messages').select('id').eq('conversation_id',conversationId)).length===0&&data(await tb.from('direct_messages').select('id').eq('conversation_id',conversationId)).length===0)
 record('UNRELATED_ACCOUNTS_HAVE_NO_EVENTS',[subscriptions.STUDENT_B,subscriptions.TEACHER_B].every(sub=>!sub.received.some(p=>p.new?.id===id||p.new?.id===reply)))
 await sa.removeChannel(subscriptions.STUDENT_A.channel)
 const gap=randomUUID();fixtures.gapMessage=gap;data(await ta.from('direct_messages').insert({id:gap,conversation_id:conversationId,sender_id:accounts.TEACHER_A.id,content:'Stage 2 readiness retest: retained reconnect fixture.'}).select('id').single())
 await subscribeReady(sa,'direct_messages',`conversation_id=eq.${conversationId}`,channel=>channels.push([sa,channel]))
 record('RECONNECT_SNAPSHOT_CATCHUP',data(await sa.from('direct_messages').select('id').eq('conversation_id',conversationId)).some(row=>row.id===gap))
}catch(error){console.log('REALTIME_RETEST_FAILED');report.failure=/^[A-Z_]+$/.test(error.message)?error.message:'TRANSPORT_ERROR';process.exitCode=1}
finally{
 for(const [client,channel] of channels)try{await client.removeChannel(channel)}catch{}
 for(const {client} of Object.values(accounts))try{await client.auth.signOut({scope:'local'})}catch{}
 report.finishedAt=new Date().toISOString();report.verdict=report.failure||results.some(r=>r.status==='FAIL')?'FAIL':'PASS';writeFileSync('docs/STAGE2_REALTIME_RETEST.json',JSON.stringify(report,null,2)+'\n');console.log(`REALTIME_RETEST: ${report.verdict}`)
}
