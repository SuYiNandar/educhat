// Exact route-handler code + real PostgreSQL grants/RLS/RPCs. No live URL/key.
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import vm from 'node:vm'
import ts from 'typescript'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { acceptanceEnv } from './acceptance-config.mjs'
const nodeRequire=createRequire(import.meta.url)
export async function applicationChecks(db, id) {
  const results = [], calls = { provider: 0 }, state = { user: 1, ready: true, enabled: true, provider: 'grounded' }
  let queue = Promise.resolve()
  const query = (role, user, sql, args=[]) => {
    const job = queue.then(async () => {
      await db.exec(`BEGIN;SET LOCAL ROLE ${role}`)
      try { await db.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[user || '']); const r = await db.query(sql,args); await db.exec('COMMIT'); return { data:r.rows, count:r.rows.length, error:null } }
      catch(e){await db.exec('ROLLBACK');return {data:null,error:{message:e.message,code:e.code}}}
    });queue=job.then(()=>{},()=>{});return job
  }
  const ident = value => { assert.match(value,/^[a-z_]+$/);return '"'+value+'"' }
  const allowed = ['subjects','subject_info','profiles','categories','knowledge_entries','keywords','ai_chat_sessions','ai_messages','ai_chat_requests','ai_message_sources']
  function adapter(role, user) {
    return { auth: { getUser:async()=>({data:{user:user?{id:user}:null},error:null}) },
      rpc:async(name,args)=>{assert.ok(['claim_ai_request','finish_ai_request','create_campus_ai_session','finish_campus_ai_request'].includes(name));const entries=Object.entries(args);const r=await query(role,user,`SELECT public.${ident(name)}(${entries.map(([key],i)=>`${ident(key)} => $${i+1}`).join(',')}) data`,entries.map(([,value])=>value));return {...r,data:r.data?.[0]?.data??null}},
      from(table){assert.ok(allowed.includes(table));let columns='*', filters=[], order=[], limit=null, single=false, operation='select', values=null, counted=false, keyset=null
        const b={select(c='*',opts){columns=c;counted=opts?.count==='exact';return b},eq(k,v){filters.push([k,'=',v]);return b},in(k,v){filters.push([k,'IN',v]);return b},order(k,o){order.push([k,o?.ascending===false?'DESC':'ASC']);return b},limit(n){limit=n;return b},single(){single=true;return b},maybeSingle(){single=true;return b},insert(v){operation='insert';values=v;return b},update(v){operation='update';values=v;return b},delete(){operation='delete';return b},or(s){const m=s.match(/^created_at\.lt\.(.+),and\(created_at\.eq\.(.+),id\.lt\.([\da-f-]+)\)$/i);assert.ok(m&&m[1]===m[2]);keyset=[m[1],m[3]];return b},retry(){return b},then(yes,no){return execute().then(yes,no)}}
        async function execute(){let args=[];const bind=v=>{args.push(v);return '$'+args.length}, joined=columns==='*,subject:subjects(name)',field=joined?"x.*,json_build_object('name',subject.name) AS subject":columns==='*'?'*':columns.split(',').map(c=>ident(c.trim())).join(','),prefix=joined?'x.':'';let sql
          if(operation==='insert'){const keys=Object.keys(values);sql=`INSERT INTO public.${ident(table)}(${keys.map(ident)}) VALUES(${keys.map(k=>bind(values[k]))}) RETURNING ${field}`}
          else {sql=operation==='delete'?`DELETE FROM public.${ident(table)}`:operation==='update'?`UPDATE public.${ident(table)} SET ${Object.entries(values).map(([k,v])=>ident(k)+'='+bind(v)).join(',')}`:`SELECT ${field}${counted?',count(*) OVER() AS __count':''} FROM public.${ident(table)}${joined?' x LEFT JOIN public.subjects subject ON subject.id=x.subject_id':''}`;const clauses=filters.map(([k,op,v])=>prefix+ident(k)+(op==='IN'?` IN (${v.map(bind).join(',')})`:'='+bind(v)));if(keyset)clauses.push(`(created_at,id)<(${bind(keyset[0])}::timestamptz,${bind(keyset[1])}::uuid)`);if(clauses.length)sql+=' WHERE '+clauses.join(' AND ');if(operation==='delete')sql+=' RETURNING '+field;if(order.length)sql+=' ORDER BY '+order.map(([k,d])=>prefix+ident(k)+' '+d);if(limit!==null)sql+=' LIMIT '+Number(limit)}
          const r=await query(role,user,sql,args);const count=counted?(r.data?.[0]?.__count?Number(r.data[0].__count):0):undefined
          if(r.data)r.data=r.data.map(row=>{delete row.__count;for(const k of Object.keys(row))if(row[k] instanceof Date)row[k]=row[k].toISOString();return row})
          return {...r,count,data:single?(r.data?.[0]??null):r.data}
        }return b
      }}
  }
  const cache=new Map(), client=()=>adapter('authenticated',state.user?id(state.user):'')
  const provider=async(source,history,message)=>{calls.provider++;
    if(state.provider==='real'){
      const env=acceptanceEnv(),modules=new Map()
      const actual=file=>{if(modules.has(file))return modules.get(file);const exports={};modules.set(file,exports);vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:n=>n==='@/lib/geminiKeys'?actual('src/lib/geminiKeys.ts'):nodeRequire(n),process:{env},Date,Math,setTimeout});return exports}
      return actual('src/lib/gemini.ts').generateCampusResponse(source,history,message)
    }
if(state.provider==='fail')throw Error('PRIVATE PROVIDER ERROR');if(state.provider==='drift')await db.query("UPDATE knowledge_entries SET title=title||' isolated-drift' WHERE entry_id=$1",[source.entryId]);return {text:state.provider==='insufficient'?'The selected FAQ does not establish that information.':source.answer,answerKind:state.provider==='insufficient'?'insufficient_information':'grounded'}}
  function load(file){file=resolve(file);if(cache.has(file))return cache.get(file);const exports={};cache.set(file,exports);const mocks={'server-only':{},'next/server':{NextResponse:{json:(body,init)=>Response.json(body,init)}},'@/lib/auth/authorization':{getIdentity:async()=>{const supabase=client();if(!state.user)return{supabase,user:null,role:null};const r=await supabase.from('profiles').select('role').eq('id',id(state.user)).single();return{supabase,user:{id:id(state.user)},role:r.data?.role}}},'@/lib/supabase/admin':{createAdminClient:()=>adapter('service_role','')},'@/lib/gemini':{generateCampusResponse:provider,generateAIResponse:async()=>({text:'Subject response',needsTeacher:false})}}
    vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:name=>name in mocks?mocks[name]:load(name.startsWith('@/')?resolve('src',name.slice(2)+'.ts'):resolve(dirname(file),name+'.ts')),Buffer,URL,Request,Response,crypto,console,process:{get env(){return {CAMPUS_SCHEMA_READY:String(state.ready),CAMPUS_ASSISTANT_ENABLED:String(state.enabled)}}}});return exports
  }
  const create=load('src/app/api/campus/chat-sessions/route.ts'),chat=load('src/app/api/campus/chat/route.ts'),history=load('src/app/api/campus/chat-sessions/[sessionId]/messages/route.ts'),subjectCreate=load('src/app/api/chat-sessions/route.ts'),subjectChat=load('src/app/api/chat/route.ts'),subjectDelete=load('src/app/api/chat-sessions/[sessionId]/route.ts')
  const post=(route,body)=>route.POST(new Request('http://isolated.test/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}))
  const get=(session,before)=>history.GET(new Request('http://isolated.test/api/messages'+(before?'?before='+encodeURIComponent(before):'')),{params:Promise.resolve({sessionId:session})})
  const check=async(name,run)=>{try{await run();results.push({name,status:'PASS'})}catch(e){results.push({name,status:'FAIL',reason:e.message});throw e}}
  await db.exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'")
  await check('HTTP handlers deny disabled feature, anonymous and teacher callers before writes',async()=>{for(const [user,expected] of [[null,401],[3,403]]){state.user=user;assert.equal((await post(create,{})).status,expected)}state.user=1;state.ready=false;assert.equal((await post(create,{})).status,503);state.ready=true;state.enabled=false;assert.equal((await post(create,{})).status,503);state.enabled=true})
  let subjectSession
  await check('Subject create retains exact six original fields; campus rejected by subject chat',async()=>{const r=await post(subjectCreate,{subjectId:id(4)});assert.equal(r.status,201);const saved=await r.json();subjectSession=saved.id;assert.deepEqual(Object.keys(saved).sort(),['id','student_id','subject_id','title','created_at','updated_at'].sort())})
  const session=id(500), request=id(501)
  await check('Actual campus create handler validates input and identical creation retry',async()=>{for(const bad of [{sessionId:session,entryId:1,language:'my'},{sessionId:session,entryId:1,language:'en',studentId:id(2)}])assert.equal((await post(create,bad)).status,400);for(let i=0;i<2;i++){const r=await post(create,{sessionId:session,entryId:1,language:'en'});assert.equal(r.status,200);assert.equal((await r.json()).id,session)}assert.equal((await post(subjectChat,{sessionId:session,requestId:id(502),message:'Question'})).status,404);state.user=2;assert.equal((await post(create,{sessionId:session,entryId:1,language:'en'})).status,409);state.user=1})
  await check('Existing subject handler persists, reopens and replays the exact original four-field chat contract',async()=>{
    const body={sessionId:subjectSession,requestId:id(520),message:'Existing subject question'}
    const first=await post(subjectChat,body);assert.equal(first.status,200,await first.clone().text());const saved=await first.json()
    assert.deepEqual(Object.keys(saved).sort(),['content','needsTeacher','userMessage','assistantMessage'].sort());assert.equal(saved.content,'Subject response')
    assert.deepEqual(await(await post(subjectChat,body)).json(),saved)
    assert.equal((await db.query('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[subjectSession])).rows[0].n,2)
    assert.equal((await db.query('SELECT count(*)::int n FROM ai_message_sources WHERE message_id=$1',[saved.assistantMessage.id])).rows[0].n,0)
    assert.equal((await client().from('ai_messages').select('id,role,content').eq('session_id',subjectSession)).data.length,2)
  })
  await check('Existing subject DELETE retains owner isolation, success shape and missing-session404 after schema changes',async()=>{
    const remove=()=>subjectDelete.DELETE(new Request('http://isolated.test/api',{method:'DELETE'}),{params:Promise.resolve({sessionId:subjectSession})})
    state.user=2;assert.equal((await remove()).status,404);state.user=3;assert.equal((await remove()).status,403);state.user=1
    const result=await remove();assert.equal(result.status,200);assert.deepEqual(await result.json(),{ok:true});assert.equal((await remove()).status,404)
    assert.equal((await db.query('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[subjectSession])).rows[0].n,0)
  })
  await check('Actual campus handler persists exact source and replays without another provider call',async()=>{const body={sessionId:session,requestId:request,message:'Explain this FAQ.'};const r=await post(chat,body);assert.equal(r.status,200,await r.clone().text());const saved=await r.json();assert.equal(saved.sources[0].entryId,1);assert.ok(!JSON.stringify(saved).includes('source_snapshot'));const n=calls.provider;assert.deepEqual(await (await post(chat,body)).json(),saved);assert.equal(calls.provider,n);assert.equal((await post(chat,{...body,message:'Changed question'})).status,409)})
  await check('Handler owner isolation and safe paged transcript contracts',async()=>{state.user=2;assert.equal((await get(session)).status,404);assert.equal((await post(chat,{sessionId:session,requestId:id(503),message:'Question'})).status,404);state.user=3;assert.equal((await get(session)).status,403);state.user=1;const r=await get(session);assert.equal(r.status,200);const body=await r.json();assert.equal(body.messages.length,2);assert.equal(body.sources.length,1);assert.ok(!JSON.stringify(body).includes('source_snapshot'));assert.equal((await get(session,Buffer.from(JSON.stringify({createdAt:"bad),id.gt.x",id:id(1)})).toString('base64url'))).status,400)})
  await check('Transcript keyset pages never drop equal-timestamp messages or exceed50',async()=>{for(let i=0;i<115;i++)await db.query("INSERT INTO ai_messages(id,session_id,role,content,created_at) VALUES($1,$2,'user','Isolated history row','2026-01-01T00:00:00Z')",[id(600+i),session]);let cursor=null,seen=[];do{const r=await get(session,cursor);assert.equal(r.status,200,JSON.stringify({cursor,body:await r.clone().text()}));const page=await r.json();assert.ok(page.messages.length<=50);seen.push(...page.messages.map(m=>m.id));cursor=page.nextCursor}while(cursor);assert.equal(seen.length,117);assert.equal(new Set(seen).size,117)})
  await check('Provider error is sanitized, retains retry identity, and persists no turn',async()=>{state.provider='fail';const b={sessionId:session,requestId:id(510),message:'New question'};const r=await post(chat,b);assert.equal(r.status,503);assert.ok(!(await r.text()).includes('PRIVATE'));assert.equal((await db.query('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[session])).rows[0].n,117);state.provider='insufficient';const retry=await post(chat,b);assert.equal(retry.status,200);assert.equal((await retry.json()).answerKind,'insufficient_information')})
  await check('Source drift cannot commit messages or cached response through handler',async()=>{await db.exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'");const old=(await db.query('SELECT title FROM knowledge_entries WHERE entry_id=1')).rows[0].title;state.provider='drift';try{const r=await post(chat,{sessionId:session,requestId:id(511),message:'Another question'});assert.equal(r.status,503);assert.equal((await db.query('SELECT response FROM ai_chat_requests WHERE request_id=$1',[id(511)])).rows[0].response,null)}finally{await db.query('UPDATE knowledge_entries SET title=$1 WHERE entry_id=1',[old]);state.provider='grounded'}})
  await check('Disabled writes preserve readable transcripts for operational rollback',async()=>{state.enabled=false;assert.equal((await post(chat,{sessionId:session,requestId:id(512),message:'Question'})).status,503);assert.equal((await get(session)).status,200);state.enabled=true})
  if(process.argv.includes('--real-provider'))await check('Real Gemini end-to-end handler response is persisted atomically and replayed without another generation',async()=>{await db.exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'");state.provider='real';try{const body={sessionId:session,requestId:id(529),message:'Explain the selected FAQ faithfully.'};const first=await post(chat,body);assert.equal(first.status,200);const saved=await first.json();assert.equal(saved.answerKind,'grounded');assert.equal(saved.sources[0].entryId,1);const n=calls.provider;assert.deepEqual(await(await post(chat,body)).json(),saved);assert.equal(calls.provider,n);assert.equal((await db.query('SELECT count(*)::int n FROM ai_message_sources WHERE message_id=$1',[saved.assistantMessage.id])).rows[0].n,1)}finally{state.provider='grounded'}})
  const historyData=load('src/lib/student/data.ts');let historyRows=[]
  await check('Actual history reader handles subject and campus rows and preserves title context',async()=>{const r=await historyData.loadHistory(client(),id(1));historyRows=r.rows;assert.ok(r.rows.some(s=>s.scope==='campus'&&s.subject_id===null));assert.ok(r.rows.some(s=>s.scope==='subject'&&s.subject_id!==null));assert.ok(r.rows.every(s=>s.student_id===id(1)))})
  let browser=null
  if(process.argv.includes('--browser')){await db.exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'");const repo=load('src/lib/knowledge/repository.ts');const data=await repo.loadKnowledge(client());const {browserChecks}=await import('./campus-browser.mjs');browser=await browserChecks({entries:data.dataset.entries,historyRows,post,get,create,chat})}
  return {environment:'Exact route modules, real isolated PG17 RLS/RPCs, mocked Auth identity and Gemini output; not live Supabase HTTP/Auth',results,providerCalls:calls.provider,browser}
}
