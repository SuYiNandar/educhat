// Explicitly approved development acceptance. Retains synthetic fixtures; no deletes.
import { createServerClient } from '@supabase/ssr'
import { randomUUID, createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { acceptanceEnv, adminClient, inspect, approvedUrl } from './helpers/acceptance-config.mjs'
import { PGlite } from '@electric-sql/pglite'
import { subscribeReady } from './helpers/realtime-subscription.mjs'
const hashDb=new PGlite()
const env=acceptanceEnv(), results=[], accounts={}, channels=[]
const report={target:{app:'http://localhost:3000',project:'botfwrnpemrhopjjqcjn'},startedAt:new Date().toISOString(),results,fixtures:{},limitations:['API/SSR/PostgREST/Realtime acceptance; visual browser forms and email confirmation delivery are not exercised.','Daily 100-request quota is covered by isolated regression; live minute quota is exercised without 100 synthetic writes.']}
function record(name,status,detail){results.push({name,status,...(detail?{detail}:{})});console.log(`${name}: ${status}${detail?` (${detail})`:''}`)}
function requireOk(result){if(result.error)throw Error(`HTTP_${result.status||result.error.status||'ERROR'}_${result.error.code||'SDK'}`);return result.data}
function ensure(condition,message='ASSERTION'){if(!condition)throw Error(message)}
async function test(name,fn){try{await fn();record(name,'PASS');return true}catch(error){record(name,'FAIL',/^[A-Z0-9_]+$/.test(error.message)?error.message:'TRANSPORT_OR_ASSERTION');return false}}
async function denied(query){const result=await query;if(result.error)return;ensure(Array.isArray(result.data)&&result.data.length===0,'UNAUTHORIZED_WRITE_RETURNED_ROWS')}
async function hidden(query){const result=await query;if(result.error)return;ensure(Array.isArray(result.data)&&!result.data.length,'CROSS_ACCOUNT_ROWS_VISIBLE')}
async function http(label,path,body,method='POST'){
 const jar=accounts[label]?.jar||new Map()
 const response=await fetch(new URL(path,env.ACCEPTANCE_BASE_URL),{method,redirect:'manual',headers:{'content-type':'application/json',Cookie:[...jar].map(([k,v])=>`${k}=${v}`).join('; ')},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(65000)})
 let data;try{data=await response.json()}catch{}
 return {status:response.status,data,location:response.headers.get('location')}
}
async function knowledge(admin){
 const out={}
 for(const [table,count,key,expected] of [['categories',8,'category_id','703e6715e1a16797c4e697e318824921'],['knowledge_entries',40,'entry_id','c9b475c59a09792a2d817252682aa781'],['keywords',303,'keyword_id','6afe565a9ea425b195280bde28b4a308']]){
  const rows=requireOk(await admin.from(table).select('*').order(key).range(0,999))
  ensure(rows.length===count,'KNOWLEDGE_COUNT_MISMATCH')
  // Local PostgreSQL jsonb serialization reproduces the original SQL hash;
  // this executes no SQL and performs no writes on the live database.
  const originalHash=(await hashDb.query("SELECT md5(string_agg(value::text,'|' ORDER BY (value->>$2)::int)) AS hash FROM jsonb_array_elements($1::jsonb)",[JSON.stringify(rows),key])).rows[0].hash
  ensure(originalHash===expected,'ORIGINAL_KNOWLEDGE_HASH_MISMATCH')
  out[table]={count:rows.length,originalMd5:originalHash,sha256:createHash('sha256').update(JSON.stringify(rows)).digest('hex')}
 }
 return out
}
async function subscribe(client,table,filter){
 return subscribeReady(client,table,filter,channel=>channels.push([client,channel]))
}
async function waitEvent(subscription,id){const deadline=Date.now()+15000;while(Date.now()<deadline){if(subscription.received.some(p=>p.new?.id===id))return;await new Promise(resolve=>setTimeout(resolve,100))}throw Error('REALTIME_EVENT_TIMEOUT')}
let admin,before
try{
 ensure(env.ACCEPTANCE_STAGING_CONFIRMED==='true'&&env.ACCEPTANCE_PROJECT_URL===approvedUrl&&env.ACCEPTANCE_BASE_URL==='http://localhost:3000','APPROVAL_CONFIG_MISMATCH')
 admin=adminClient(env);const {users}=await inspect(admin,env);record('READ_ONLY_KEY_AND_PROJECT_IDENTITY','PASS')
 before=await knowledge(admin);report.knowledgeBefore=before;record('KNOWLEDGE_BASELINE_COUNTS','PASS')
 let ready=true
 for(const label of ['STUDENT_A','STUDENT_B','TEACHER_A','TEACHER_B']){
  const email=env[`ACCEPTANCE_${label}_EMAIL`],password=env[`ACCEPTANCE_${label}_PASSWORD`],id=env[`ACCEPTANCE_${label}_ID`]
  const user=users.find(u=>u.id===id&&u.email===email)
  ensure(user&&user.app_metadata.phase1_acceptance_marker===env.ACCEPTANCE_FIXTURE_MARKER,'UNOWNED_TEST_ACCOUNT')
  const jar=new Map()
  const client=createServerClient(approvedUrl,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:items=>items.forEach(({name,value})=>value?jar.set(name,value):jar.delete(name))},global:{fetch:(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(20000)})}})
  accounts[label]={client,jar,id}
  const passed=await test(`${label}_AUTH_ROLE_AND_SESSION`,async()=>{
   const login=requireOk(await client.auth.signInWithPassword({email,password}));ensure(login.user.id===id,'LOGIN_ID_MISMATCH')
   const role=label.startsWith('STUDENT')?'student':'teacher'
   const profile=requireOk(await client.from('profiles').select('id,full_name,role,avatar_url,created_at,updated_at').eq('id',id).single())
   ensure(profile.role===role,'EXPECTED_ROLE_NOT_PROVISIONED')
   requireOk(await client.auth.refreshSession());ensure(requireOk(await client.auth.getUser()).user.id===id,'SESSION_USER_MISMATCH')
   ensure((await http(label,`/${role}`,undefined,'GET')).status===200,'OWN_ROLE_ROUTE')
   const wrong=await http(label,`/${role==='student'?'teacher':'student'}`,undefined,'GET')
   ensure(wrong.status===307&&new URL(wrong.location,'http://localhost:3000').pathname===`/${role}`,'WRONG_ROLE_ROUTE')
  });ready&&=passed
  if(passed)await test(`${label}_AUTHENTICATED_APP_PAGES`,async()=>{
   const paths=label.startsWith('STUDENT')?['/student/ai-chats','/student/messages']:['/teacher/subjects','/teacher/messages']
   for(const path of paths)ensure((await http(label,path,undefined,'GET')).status===200,'AUTHENTICATED_APP_PAGE')
  })
 }
 const sa=accounts.STUDENT_A.client,sb=accounts.STUDENT_B.client,ta=accounts.TEACHER_A.client,tb=accounts.TEACHER_B.client
 await test('STUDENT_PROFILE_ROLE_AND_EMAIL_BOUNDARY',async()=>{
  await denied(sa.from('profiles').update({role:'teacher'}).eq('id',accounts.STUDENT_A.id).select('id'))
  ensure(requireOk(await sa.from('profiles').select('role').eq('id',accounts.STUDENT_A.id).single()).role==='student','ROLE_ESCALATED')
  ensure((await sa.from('profiles').select('email').eq('id',accounts.STUDENT_A.id)).error,'PROFILE_EMAIL_EXPOSED')
  await hidden(sa.from('profiles').select('id').eq('id',accounts.STUDENT_B.id))
 })
 await test('USER_METADATA_CANNOT_PROMOTE_STUDENT',async()=>{
  try {
   requireOk(await sa.auth.updateUser({data:{role:'teacher'}}))
   ensure(requireOk(await sa.from('profiles').select('role').eq('id',accounts.STUDENT_A.id).single()).role==='student','METADATA_ROLE_ESCALATION')
  } finally { requireOk(await sa.auth.updateUser({data:{role:'student'}})) }
 })
 await test('STUDENT_CANNOT_CREATE_SUBJECT',async()=>await denied(sa.from('subjects').insert({teacher_id:accounts.STUDENT_A.id,name:`DENIED ${randomUUID()}`}).select('id')))
 if(ready)await test('TEACHER_STUDENT_API_BOUNDARIES',async()=>{
  for(const path of ['/api/chat','/api/chat-sessions'])ensure((await http('TEACHER_A',path,{})).status===403,'TEACHER_API_ALLOWED')
 })
 if(!ready){record('REMAINING_FIXTURE_TESTS','BLOCKED','ACCOUNT_ROLE_OR_APP_SESSION_NOT_READY')}else{
  const fixtureName=`Phase1B ${randomUUID()}`
  let subject,info,session,sessionB,conversation
  const subjectsReady=await test('TEACHER_SUBJECT_CREATE_AND_MANAGE',async()=>{
   subject=requireOk(await ta.from('subjects').insert({teacher_id:accounts.TEACHER_A.id,name:fixtureName,description:'Synthetic acceptance fixture; retained.'}).select('id').single());report.fixtures.subject=subject.id
   const updated=requireOk(await ta.from('subjects').update({description:'Synthetic acceptance fixture updated.'}).eq('id',subject.id).select('id'));ensure(updated.length===1,'SUBJECT_UPDATE')
   info=requireOk(await ta.from('subject_info').insert({subject_id:subject.id,category:'general',title:'Synthetic test fact',content:'For this synthetic course, the acceptance code is ORCHID-739.'}).select('id').single());report.fixtures.subjectInfo=info.id
   ensure(requireOk(await ta.from('subject_info').update({title:'Synthetic acceptance code'}).eq('id',info.id).select('id')).length===1,'INFO_UPDATE')
  })
  if(subjectsReady){
   await test('SUBJECT_OWNERSHIP_AND_STUDENT_BOUNDARIES',async()=>{
    await denied(tb.from('subjects').update({description:'DENIED'}).eq('id',subject.id).select('id'))
    await denied(tb.from('subject_info').update({title:'DENIED'}).eq('id',info.id).select('id'))
    await denied(sa.from('subject_info').insert({subject_id:subject.id,title:'DENIED',content:'DENIED'}).select('id'))
    ensure(requireOk(await sa.from('subjects').select('id').eq('id',subject.id)).length===1,'STUDENT_SUBJECT_READ')
    ensure(requireOk(await sa.from('subject_info').select('id').eq('id',info.id)).length===1,'STUDENT_INFO_READ')
   })
   const sessionsReady=await test('STUDENT_CREATE_CHAT_SESSIONS',async()=>{
    const a=await http('STUDENT_A','/api/chat-sessions',{subjectId:subject.id}),b=await http('STUDENT_B','/api/chat-sessions',{subjectId:subject.id})
    report.sessionCreateStatuses={studentA:a.status,studentB:b.status};ensure(a.status===201&&b.status===201,'SESSION_API_CREATE');session=a.data;sessionB=b.data
    report.fixtures.sessionA=session.id;report.fixtures.sessionB=sessionB.id
   })
   if(sessionsReady){
    await test('AI_SESSION_ISOLATION_AND_CLIENT_WRITE_DENIAL',async()=>{
     for(const client of [sb,ta,tb])await hidden(client.from('ai_chat_sessions').select('id').eq('id',session.id))
     ensure((await http('STUDENT_B','/api/chat',{sessionId:session.id,requestId:randomUUID(),message:'Forbidden'})).status===404,'CROSS_ACCOUNT_CHAT_API')
     await denied(sa.from('ai_messages').insert({session_id:session.id,role:'assistant',content:'DENIED'}).select('id'))
     ensure((await sa.rpc('finish_ai_request',{p_request:randomUUID(),p_attempt:randomUUID(),p_text:'DENIED',p_needs_teacher:false})).error,'CLIENT_FINISH_ALLOWED')
    })
    let answer,requestId=randomUUID();report.fixtures.geminiRequest=requestId
    const generated=await test('LIVE_GEMINI_AND_ATOMIC_MESSAGE_PERSISTENCE',async()=>{
     const result=await http('STUDENT_A','/api/chat',{sessionId:session.id,requestId,message:'What is the synthetic course acceptance code? Answer with the code only.'})
     ensure(result.status===200,`GEMINI_HTTP_${result.status}`);answer=result.data
     ensure(typeof answer.content==='string'&&answer.content.includes('ORCHID-739'),'GEMINI_CONTEXT_ANSWER')
     ensure(answer.userMessage?.id&&answer.assistantMessage?.id,'PERSISTED_IDS_MISSING')
     const messages=requireOk(await sa.from('ai_messages').select('id,role,content').eq('session_id',session.id).order('created_at'))
     ensure(messages.length===2&&messages[0].role==='user'&&messages[1].role==='assistant','PAIRED_MESSAGE_PERSISTENCE')
     ensure(messages[1].id===answer.assistantMessage.id&&messages[1].content===answer.content,'RESPONSE_PERSISTENCE_MATCH')
    })
    if(!generated)record('AI_REPLAY_DUPLICATE_PREVENTION_AND_MESSAGE_ISOLATION','BLOCKED','LIVE_GENERATION_DID_NOT_COMPLETE')
    if(generated)await test('AI_REPLAY_DUPLICATE_PREVENTION_AND_MESSAGE_ISOLATION',async()=>{
     const replay=await http('STUDENT_A','/api/chat',{sessionId:session.id,requestId,message:'What is the synthetic course acceptance code? Answer with the code only.'})
     ensure(replay.status===200&&replay.data.assistantMessage?.id===answer.assistantMessage.id,'REPLAY_IDS_CHANGED')
     ensure(requireOk(await sa.from('ai_messages').select('id').eq('session_id',session.id)).length===2,'DUPLICATE_MESSAGES')
     for(const client of [sb,ta,tb])await hidden(client.from('ai_messages').select('id').eq('session_id',session.id))
    })
    await test('GLOBAL_REQUEST_ID_CROSS_ACCOUNT_CONCURRENCY',async()=>{
     const id=randomUUID(),attemptA=randomUUID(),attemptB=randomUUID(),message='Synthetic collision claim; no provider call.'
     const [a,b]=await Promise.all([sa.rpc('claim_ai_request',{p_request:id,p_session:session.id,p_message:message,p_attempt:attemptA}),sb.rpc('claim_ai_request',{p_request:id,p_session:sessionB.id,p_message:message,p_attempt:attemptB})])
     const states=[requireOk(a).state,requireOk(b).state].sort();ensure(JSON.stringify(states)===JSON.stringify(['claimed','conflict']),'COLLISION_STATES')
     const row=requireOk(await admin.from('ai_chat_requests').select('request_id,attempt_id,status').eq('request_id',id).single())
     ensure(row.attempt_id===(a.data.state==='claimed'?attemptA:attemptB),'COLLISION_ATTEMPT_CHANGED')
     requireOk(await admin.from('ai_chat_requests').update({status:'failed'}).eq('request_id',id).eq('attempt_id',row.attempt_id).eq('status','pending'))
     report.fixtures.collisionRequest=id
    })
    await test('LIVE_MINUTE_QUOTA_AND_API_429',async()=>{
     let limited=false
     for(let i=0;i<7;i++){
      const id=randomUUID(),attempt=randomUUID()
      const claim=requireOk(await sa.rpc('claim_ai_request',{p_request:id,p_session:session.id,p_message:'Synthetic quota claim; no provider call.',p_attempt:attempt}))
      if(claim.state==='limited'){limited=true;break}
      ensure(claim.state==='claimed','QUOTA_CLAIM_STATE')
      requireOk(await admin.from('ai_chat_requests').update({status:'failed'}).eq('request_id',id).eq('attempt_id',attempt).eq('status','pending'))
     }
     ensure(limited,'MINUTE_LIMIT_NOT_ENFORCED')
     ensure((await http('STUDENT_A','/api/chat',{sessionId:session.id,requestId:randomUUID(),message:'Quota should stop before Gemini.'})).status===429,'API_RATE_LIMIT')
     const id=randomUUID(),attempt=randomUUID(),other=requireOk(await sb.rpc('claim_ai_request',{p_request:id,p_session:sessionB.id,p_message:'Other student quota independence.',p_attempt:attempt}))
     ensure(other.state==='claimed','CROSS_STUDENT_QUOTA_LEAK')
     requireOk(await admin.from('ai_chat_requests').update({status:'failed'}).eq('request_id',id).eq('attempt_id',attempt).eq('status','pending'))
    })
   }
   const dmReady=await test('STUDENT_TEACHER_CONVERSATION_AND_DIRECTORY',async()=>{
    conversation=requireOk(await sa.from('conversations').insert({student_id:accounts.STUDENT_A.id,teacher_id:accounts.TEACHER_A.id,subject_id:subject.id}).select('id').single());report.fixtures.conversation=conversation.id
    const nested=requireOk(await sa.from('conversations').select('id,profiles!conversations_teacher_id_fkey(id,full_name,role)').eq('id',conversation.id).single());ensure(nested.profiles?.id===accounts.TEACHER_A.id,'NESTED_PROFILE_QUERY')
    ensure(requireOk(await ta.from('profiles').select('id,full_name').eq('id',accounts.STUDENT_A.id)).length===1,'COUNTERPART_DIRECTORY')
   })
   if(dmReady){
    await test('BIDIRECTIONAL_REALTIME_PERSISTENCE_AND_DEDUPLICATION',async()=>{
     const teacherSub=await subscribe(ta,'direct_messages',`conversation_id=eq.${conversation.id}`)
     const studentSub=await subscribe(sa,'direct_messages',`conversation_id=eq.${conversation.id}`)
     const unauthorizedSub=await subscribe(sb,'direct_messages',`conversation_id=eq.${conversation.id}`)
     const unrelatedTeacherSub=await subscribe(tb,'direct_messages',`conversation_id=eq.${conversation.id}`)
     const id=randomUUID(),draft={id,conversation_id:conversation.id,sender_id:accounts.STUDENT_A.id,content:'Synthetic student acceptance message.'}
     requireOk(await sa.from('direct_messages').insert(draft).select('id').single());report.fixtures.studentMessage=id
     await waitEvent(teacherSub,id)
     const duplicate=await sa.from('direct_messages').insert(draft).select('id');ensure(duplicate.error?.code==='23505','DM_DUPLICATE_NOT_REJECTED')
     ensure(requireOk(await sa.from('direct_messages').select('id').eq('id',id)).length===1,'DM_DUPLICATE_ROW_COUNT')
     const reply=randomUUID();requireOk(await ta.from('direct_messages').insert({id:reply,conversation_id:conversation.id,sender_id:accounts.TEACHER_A.id,content:'Synthetic teacher acceptance reply.'}).select('id').single());report.fixtures.teacherMessage=reply
     await waitEvent(studentSub,reply)
     ensure(requireOk(await ta.from('direct_messages').update({is_read:true}).eq('id',id).select('id')).length===1,'RECIPIENT_READ_UPDATE')
     await denied(sa.from('direct_messages').update({is_read:true}).eq('id',id).select('id'))
     await denied(sa.from('direct_messages').update({content:'DENIED'}).eq('id',id).select('id'))
     ensure(!unauthorizedSub.received.some(p=>p.new?.id===id||p.new?.id===reply),'UNAUTHORIZED_REALTIME_EVENT')
     ensure(!unrelatedTeacherSub.received.some(p=>p.new?.id===id||p.new?.id===reply),'UNRELATED_TEACHER_REALTIME_EVENT')
     // Simulate disconnect, persist a gap message, reconnect and fetch the missed row.
     await sa.removeChannel(studentSub.channel)
     const gap=randomUUID();requireOk(await ta.from('direct_messages').insert({id:gap,conversation_id:conversation.id,sender_id:accounts.TEACHER_A.id,content:'Synthetic reconnect catch-up message.'}).select('id').single())
     await subscribe(sa,'direct_messages',`conversation_id=eq.${conversation.id}`)
     ensure(requireOk(await sa.from('direct_messages').select('id').eq('conversation_id',conversation.id)).some(row=>row.id===gap),'RECONNECT_CATCHUP')
     report.fixtures.reconnectMessage=gap
    })
    await test('DIRECT_MESSAGE_CROSS_ACCOUNT_AND_IDENTITY_BOUNDARIES',async()=>{
     for(const client of [sb,tb]){
      await hidden(client.from('conversations').select('id').eq('id',conversation.id))
      await hidden(client.from('direct_messages').select('id').eq('conversation_id',conversation.id))
     }
     await denied(sb.from('direct_messages').insert({conversation_id:conversation.id,sender_id:accounts.STUDENT_B.id,content:'DENIED'}).select('id'))
     await denied(sa.from('direct_messages').insert({conversation_id:conversation.id,sender_id:accounts.TEACHER_A.id,content:'DENIED'}).select('id'))
     await denied(sa.from('conversations').update({teacher_id:accounts.TEACHER_B.id}).eq('id',conversation.id).select('id'))
     await denied(ta.from('conversations').insert({student_id:accounts.STUDENT_A.id,teacher_id:accounts.TEACHER_A.id,subject_id:subject.id}).select('id'))
    })
   }
  }
 }
}catch(error){record('ACCEPTANCE_PREREQUISITES','BLOCKED',/^[A-Z0-9_]+$/.test(error.message)?error.message:'TRANSPORT_OR_LOCAL_ERROR')}
finally{
 for(const [client,channel] of channels)try{await client.removeChannel(channel)}catch{}
 for(const [label,{client,jar}] of Object.entries(accounts))await test(`${label}_LOGOUT_AND_APP_SESSION_CLEARED`,async()=>{
  requireOk(await client.auth.signOut({scope:'local'}));ensure(!(await client.auth.getUser()).data.user,'LOGOUT_USER_REMAINS')
  ensure((await http(label,'/api/chat',{})).status===401,'LOGOUT_API_SESSION_REMAINS');ensure(jar.size===0,'LOGOUT_COOKIES_REMAIN')
 })
 if(admin&&before)await test('KNOWLEDGE_RECORDS_UNCHANGED_DURING_ACCEPTANCE',async()=>{report.knowledgeAfter=await knowledge(admin);ensure(JSON.stringify(before)===JSON.stringify(report.knowledgeAfter),'KNOWLEDGE_HASH_CHANGED')})
 report.finishedAt=new Date().toISOString()
 record('PUBLIC_REGISTRATION_AND_EMAIL_DELIVERY','SKIPPED','FOUR_APPROVED_FIXTURES_WERE_ADMINISTRATIVELY_CREATED_AND_CONFIRMED')
 record('VISUAL_BROWSER_FORM_WORKFLOWS','SKIPPED','API_SSR_AND_REALTIME_HARNESS_ONLY')
 record('LIVE_DAILY_100_REQUEST_LIMIT','SKIPPED','ISOLATED_REGRESSION_COVERS_LIMIT_LIVE_MINUTE_LIMIT_TESTED')
 record('DESTRUCTIVE_SUBJECT_AND_SESSION_DELETION','SKIPPED','RETAIN_SYNTHETIC_FIXTURES_NO_RECORD_DELETION')
 report.counts=results.reduce((counts,result)=>{counts[result.status]=(counts[result.status]||0)+1;return counts},{PASS:0,FAIL:0,BLOCKED:0,SKIPPED:0})
 report.verdict=results.some(r=>r.status==='FAIL'||r.status==='BLOCKED')?'BLOCKED':'API_ACCEPTANCE_PASSED_BROWSER_ACCEPTANCE_PENDING'
 writeFileSync('docs/PHASE1B_LIVE_RESULTS.json',JSON.stringify(report,null,2)+'\n')
 console.log(`VERDICT: ${report.verdict}`);process.exitCode=report.verdict==='BLOCKED'?1:0
 await hashDb.close()
}
