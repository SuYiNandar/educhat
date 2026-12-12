// Database operations use only a new isolated PostgreSQL17 cluster. Optional
// --real-provider uses configured Gemini keys, never a remote database.
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
const { default: EmbeddedPostgres } = await import('/private/tmp/educhat-campus-pg/node_modules/embedded-postgres/dist/index.js')
const { default: pg } = await import('/private/tmp/educhat-campus-pg/node_modules/pg/lib/index.js')
// Match PostgREST/RPC timestamp precision; JS Date would reorder microsecond turns.
pg.types.setTypeParser(1184, value => value.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00'))
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
const read = p => readFileSync(p, 'utf8'), id = n => `00000000-0000-4000-8000-${String(n).padStart(12,'0')}`
const directory = mkdtempSync(join(tmpdir(),'educhat-campus-isolated-')), password = randomUUID()
const server = new EmbeddedPostgres({ databaseDir: join(directory,'db'), user:'postgres',password,port:55442,persistent:true,autoRehydrateSymlinks:true,postgresFlags:['-h','127.0.0.1'],onLog:()=>{},onError:()=>{} })
const client = new pg.Client({ host:'127.0.0.1',port:55442,user:'postgres',password,database:'postgres' })
const db = { query:(...args)=>client.query(...args),exec:sql=>client.query(sql),close:async()=>{await client.end();await server.stop()} }, results = []
const report = { date: '2026-12-12', environment: 'New disposable embedded PostgreSQL 17 cluster on loopback port55442; Supabase auth.uid/roles/publication simulated; no remote URLs/live credentials; temporary runtime only', results }
const q = async (sql, args=[]) => (await db.query(sql,args)).rows
const exec = sql => db.exec(sql)
const check = async (name, run) => { try { await run(); results.push({ name, status:'PASS' }) } catch(e) { results.push({ name, status:'FAIL', reason:e.message }); throw e } }
const as = async (role, uid, run) => { await exec(`BEGIN;SET LOCAL ROLE ${role};SELECT set_config('request.jwt.claim.sub','${uid || ''}',true)`);try { const r=await run(); await exec('COMMIT'); return r } catch(e) { await exec('ROLLBACK'); throw e } }
const fail = async (run, pattern) => assert.rejects(run,pattern)
const claim = (user,session,request,attempt,message='Question') => as('authenticated',id(user),async()=> (await q('SELECT claim_ai_request($1,$2,$3,$4) r',[id(request),id(session),message,id(attempt)]))[0].r)
const create = (owner,session,entry=1,lang='en') => as('service_role','',async()=> (await q('SELECT create_campus_ai_session($1,$2,$3,$4) r',[id(owner),id(session),entry,lang]))[0].r)
const snapshot = async (entry=1,lang='en') => (await q(`SELECT jsonb_build_object('entryId',k.entry_id,'title',k.title,'categoryId',c.category_id,'categoryName',c.category_name,'answerLanguage',$2::text,'answer',CASE $2 WHEN 'en' THEN answer_en WHEN 'th' THEN answer_th ELSE answer_mm END,'relatedOffice',related_office) r FROM knowledge_entries k JOIN categories c USING(category_id) WHERE entry_id=$1`,[entry,lang]))[0].r
const finish = (request,attempt,source,text='Answer',kind='grounded') => as('service_role','',async()=> (await q('SELECT finish_campus_ai_request($1,$2,$3,$4,$5) r',[id(request),id(attempt),text,source,kind]))[0].r)
const kb = async () => { const result={};for(const [t,k] of [['categories','category_id'],['knowledge_entries','entry_id'],['keywords','keyword_id']])result[t]=(await q(`SELECT count(*)::int count,md5(string_agg(to_jsonb(x)::text,'|' ORDER BY ${k})) hash FROM ${t} x`))[0];return result }

try {
 await server.initialise();await server.start();await client.connect()
 await exec(read('tests/fixtures/bootstrap.sql'))
 for(const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql']) await exec(read('supabase/migrations/'+f))
 await exec(read('tests/fixtures/supabase-default-grants.sql'));await exec(read('tests/fixtures/004_phase1_security_original.sql'));await exec(read('supabase/migrations/005_phase1_security_patch.sql'))
 // Reconstruct the seven inspected live objects' ACLs from supplied owner evidence.
 // 005 intentionally retains preexisting service DML; generic default fixture is
 // broader than the actual inspected project. No live grants are modified.
 const catalog=JSON.parse(read('docs/KB1_OWNER_CATALOG_PARSED.json')).rows
 const tables=catalog.filter(r=>r.section==='KB1_01_TABLES').map(r=>r.object)
 for(const t of tables){assert.match(t,/^[a-z_]+$/);const cols=(await q('SELECT attname FROM pg_attribute WHERE attrelid=$1::regclass AND attnum>0 AND NOT attisdropped',['public.'+t])).map(r=>r.attname);await exec(`REVOKE ALL ON ${t} FROM PUBLIC,anon,authenticated,service_role;REVOKE ALL(${cols.join(',')}) ON ${t} FROM PUBLIC,anon,authenticated,service_role`)}
 for(const r of catalog.filter(r=>r.section==='KB1_07_RAW_TABLE_ACL'&&['anon','authenticated','service_role','PUBLIC'].includes(r.details.grantee))){assert.ok(tables.includes(r.object));assert.ok(['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'].includes(r.details.privilege));await exec(`GRANT ${r.details.privilege} ON ${r.object} TO ${r.details.grantee}`)}
 for(const r of catalog.filter(r=>r.section==='KB1_08_COLUMN_ACL'&&r.details.allowed)){const [path,role,priv]=r.object.split(':');const [table,col]=path.split('.');assert.ok(tables.includes(table));assert.match(col,/^[a-z_]+$/);assert.ok(['anon','authenticated','service_role'].includes(role));assert.ok(['SELECT','INSERT','UPDATE','REFERENCES'].includes(priv));await exec(`GRANT ${priv}(${col}) ON ${table} TO ${role}`)}
 report.baseline='Repository schema/functions plus reconstructed seven-table owner-evidence ACLs; broad future defaults retained. Generic-fixture service DML mismatch was rejected, not bypassed.'
 report.version=(await q('SELECT version() v'))[0].v;report.before=await kb()
 await exec(`INSERT INTO auth.users VALUES('${id(1)}','a@example.test','{}'),('${id(2)}','b@example.test','{}'),('${id(3)}','teacher@example.test','{}');UPDATE profiles SET role='teacher' WHERE id='${id(3)}';INSERT INTO subjects(id,teacher_id,name) VALUES('${id(4)}','${id(3)}','Retained subject');INSERT INTO ai_chat_sessions(id,student_id,subject_id) VALUES('${id(5)}','${id(1)}','${id(4)}');INSERT INTO ai_messages(session_id,role,content) VALUES('${id(5)}','user','Retained user'),('${id(5)}','assistant','Retained assistant')`)
 const oldMessages=await q('SELECT * FROM ai_messages ORDER BY id'),oldSession=(await q('SELECT to_jsonb(s) r FROM ai_chat_sessions s WHERE id=$1',[id(5)]))[0].r
 const finalMigration=process.argv.includes('--final-migration'); const sql=read(finalMigration?'docs/CAMPUS_MVP_MIGRATION.sql':'docs/KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql');report.migrationFile=finalMigration?'docs/CAMPUS_MVP_MIGRATION.sql':'docs/KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql';report.sqlSha256=createHash('sha256').update(sql).digest('hex')
 await check('Unset approval gate aborts without schema changes',async()=>{await fail(()=>exec(read('docs/KB1_SCOPE_AND_PROVENANCE_PROPOSAL.sql')),/REVIEW ONLY/);await exec('ROLLBACK');assert.equal((await q("SELECT to_regclass('public.ai_message_sources') r"))[0].r,null)})
 await exec("SET educhat.guided_mvp_review='approved-rehearsal'")
 await check('Exact review SQL compiles, passes preservation and rolls back',async()=>{await exec(finalMigration?sql.replace(/COMMIT;\s*$/,'ROLLBACK;'):sql);assert.equal((await q("SELECT to_regclass('public.ai_message_sources') r"))[0].r,null);assert.deepEqual(await kb(),report.before)})
 await check('Isolated commit copy applies; existing subject/messages unchanged',async()=>{await exec(sql.replace(/ROLLBACK;\s*$/,'COMMIT;'));assert.deepEqual(await q('SELECT * FROM ai_messages ORDER BY id'),oldMessages);assert.equal((await q('SELECT scope FROM ai_chat_sessions WHERE id=$1',[id(5)]))[0].scope,'subject');assert.deepEqual((await q("SELECT to_jsonb(s)-ARRAY['scope','faq_entry_id','faq_language'] r FROM ai_chat_sessions s WHERE id=$1",[id(5)]))[0].r,oldSession);report.subjectContractGap='SELECT * would expose three new fields. The application implementation uses an explicit original six-field subject response; --application verifies it and mixed-scope readers.'})
 report.expectedFunctionPostflight=await q("SELECT p.oid::regprocedure::text signature,md5(pg_get_functiondef(p.oid)) definition_md5,p.prosecdef,p.proconfig FROM pg_proc p WHERE p.oid IN ('public.create_campus_ai_session(uuid,uuid,integer,text)'::regprocedure,'public.finish_campus_ai_request(uuid,uuid,text,jsonb,text)'::regprocedure,'public.finish_ai_request(uuid,uuid,text,boolean)'::regprocedure,'public.claim_ai_request(uuid,uuid,text,uuid)'::regprocedure) ORDER BY signature")
 await check('Reapplication is rejected atomically',async()=>{await fail(()=>exec(sql),/already exist/);await exec('ROLLBACK')})
 await check('Creation, language checks and identical UUID retry',async()=>{for(const l of ['en','th','mm']){const s=30+['en','th','mm'].indexOf(l);assert.equal((await create(1,s,1,l)).faq_language,l);assert.equal((await create(1,s,1,l)).id,id(s))}for(const l of [null,'my','','fr'])await fail(()=>create(1,39,1,l),/invalid request/);await fail(()=>create(3,39),/forbidden/);await fail(()=>create(1,39,999),/FAQ unavailable/)})
 await check('Cross-owner/binding UUID collisions cannot overwrite sessions',async()=>{await fail(()=>create(2,30),/session conflict/);await fail(()=>create(1,30,2),/session conflict/);await fail(()=>create(1,30,1,'th'),/session conflict/);assert.equal((await q('SELECT student_id FROM ai_chat_sessions WHERE id=$1',[id(30)]))[0].student_id,id(1))})
 await check('Scope constraints and immutable binding',async()=>{await fail(()=>exec(`INSERT INTO ai_chat_sessions(student_id,scope) VALUES('${id(1)}','campus')`),/check constraint/);for(const change of ["faq_language='th'","faq_entry_id=2",`student_id='${id(2)}'`,"scope='subject'"])await fail(()=>exec(`UPDATE ai_chat_sessions SET ${change} WHERE id='${id(30)}'`),/immutable/);await fail(()=>as('authenticated',id(1),()=>exec(`UPDATE ai_chat_sessions SET faq_language='th' WHERE id='${id(30)}'`)),/permission denied/)})
 await check('Two-backend cross-user request-ID collision blocks then conflicts safely',async()=>{
  await create(2,40)
  const a=new pg.Client({host:'127.0.0.1',port:55442,user:'postgres',password,database:'postgres'}),b=new pg.Client({host:'127.0.0.1',port:55442,user:'postgres',password,database:'postgres'})
  await a.connect();await b.connect()
  try {await a.query(`BEGIN;SET LOCAL ROLE authenticated;SELECT set_config('request.jwt.claim.sub','${id(1)}',true)`);await b.query(`BEGIN;SET LOCAL ROLE authenticated;SELECT set_config('request.jwt.claim.sub','${id(2)}',true)`)
   const pid=(await b.query('SELECT pg_backend_pid() pid')).rows[0].pid
   assert.equal((await a.query('SELECT claim_ai_request($1,$2,$3,$4) r',[id(200),id(32),'Concurrent',id(201)])).rows[0].r.state,'claimed')
   const waiting=b.query('SELECT claim_ai_request($1,$2,$3,$4) r',[id(200),id(40),'Concurrent',id(202)])
   let blocked=false;for(let n=0;n<50;n++){if((await q('SELECT cardinality(pg_blocking_pids($1))>0 b',[pid]))[0].b){blocked=true;break}await new Promise(resolve=>setTimeout(resolve,10))}
   assert.equal(blocked,true);await a.query('COMMIT');assert.equal((await waiting).rows[0].r.state,'conflict');await b.query('COMMIT')
   assert.equal((await q('SELECT student_id FROM ai_chat_requests WHERE request_id=$1',[id(200)]))[0].student_id,id(1));await q("UPDATE ai_chat_requests SET status='failed' WHERE request_id=$1",[id(200)])
  }finally{await a.query('ROLLBACK');await b.query('ROLLBACK');await a.end();await b.end()}
 })
 await check('Subject completion retains exact original response keys',async()=>{assert.equal((await claim(1,5,60,61)).state,'claimed');const r=await as('service_role','',async()=> (await q('SELECT finish_ai_request($1,$2,$3,false) r',[id(60),id(61),'Subject answer']))[0].r);assert.deepEqual(Object.keys(r).sort(),['content','needsTeacher','userMessage','assistantMessage'].sort())})
 const source=await snapshot(), thSource=await snapshot(1,'th'); let saved
 await check('Campus atomic completion, source attribution and cached replay',async()=>{assert.equal((await claim(1,30,62,63)).state,'claimed');saved=await finish(62,63,source);assert.equal(saved.sources.length,1);assert.equal(saved.sources[0].entryId,1);assert.equal(saved.answerLanguage,'en');assert.deepEqual((await claim(1,30,62,64)).response,saved);assert.equal((await q('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[id(30)]))[0].n,2);assert.equal((await q('SELECT count(*)::int n FROM ai_message_sources'))[0].n,1)})
 await check('Request identity conflicts across owner, session and message',async()=>{await create(2,40);assert.equal((await claim(2,40,62,65)).state,'conflict');assert.equal((await claim(1,31,62,65)).state,'conflict');assert.equal((await claim(1,30,62,65,'Changed')).state,'conflict');await fail(()=>claim(2,30,66,67),/forbidden/)})
 await check('Least privilege: owner metadata only; snapshots private even to service table reads',async()=>{for(const role of ['anon','authenticated','service_role'])await fail(()=>as(role,id(1),()=>q('SELECT source_snapshot FROM ai_message_sources')),/permission denied/);assert.equal((await as('authenticated',id(1),()=>q('SELECT title FROM ai_message_sources'))).length,1);for(const u of [2,3])assert.equal((await as('authenticated',id(u),()=>q('SELECT title FROM ai_message_sources'))).length,0);for(const role of ['anon','authenticated'])await fail(()=>as(role,id(1),()=>q('SELECT create_campus_ai_session($1,$2,1,\'en\')',[id(1),id(99)])),/permission denied/);for(const role of ['anon','authenticated','service_role'])for(const p of ['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'])assert.equal((await q('SELECT has_table_privilege($1,\'public.ai_message_sources\',$2) b',[role,p]))[0].b,false)})
 await check('Cross-scope finishers reject wrong scope',async()=>{await claim(1,31,70,71);await fail(()=>as('service_role','',()=>q('SELECT finish_ai_request($1,$2,\'bad\',false)',[id(70),id(71)])),/subject scope/);await claim(1,5,72,73);await fail(()=>finish(72,73,source),/forbidden/);await exec(`UPDATE ai_chat_requests SET status='failed' WHERE request_id IN ('${id(70)}','${id(72)}')`)})
 // Reset only synthetic usage timestamps in disposable database, never live.
 await exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'")
 await check('Invalid response and attempt checks reject without persistence',async()=>{await claim(1,31,74,75);for(const text of [null,'','   ','\u00a0','x'.repeat(12001)])await fail(()=>finish(74,75,thSource,text),/invalid response/);await fail(()=>finish(74,76,thSource),/invalid attempt/);assert.equal((await q('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[id(31)]))[0].n,0)})
 await check('Source drift and inactive/null eligibility reject atomically',async()=>{const original=(await q('SELECT title,status FROM knowledge_entries WHERE entry_id=1'))[0];await exec("UPDATE knowledge_entries SET title='Isolated drift' WHERE entry_id=1");await fail(()=>finish(74,75,thSource),/source changed/);await db.query('UPDATE knowledge_entries SET title=$1 WHERE entry_id=1',[original.title]);for(const status of ['inactive',null]){await db.query('UPDATE knowledge_entries SET status=$1 WHERE entry_id=1',[status]);await fail(()=>finish(74,75,thSource),/FAQ unavailable/);await fail(()=>create(1,49),/FAQ unavailable/)}await db.query('UPDATE knowledge_entries SET status=$1 WHERE entry_id=1',[original.status]);assert.equal((await q('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[id(31)]))[0].n,0)})
 await check('Every selected source field and fallback drift rejects without a partial turn; bound FAQ deletion is denied',async()=>{
  const entry=(await q('SELECT * FROM knowledge_entries WHERE entry_id=1'))[0], category=(await q('SELECT category_name FROM categories WHERE category_id=$1',[entry.category_id]))[0]
  const before=await q('SELECT title,updated_at FROM ai_chat_sessions WHERE id=$1',[id(31)])
  report.sourceDriftMatrix=[]
  const cases=[
   ['selected answer','knowledge_entries','answer_th',entry.answer_th+' isolated drift',entry.answer_th],
   ['title','knowledge_entries','title',entry.title+' isolated drift',entry.title],
   ['category ID','knowledge_entries','category_id',2,entry.category_id],
   ['category name','categories','category_name',category.category_name+' isolated drift',category.category_name],
   ['related office','knowledge_entries','related_office','Isolated changed office',entry.related_office],
   ['fallback choice after missing translation','knowledge_entries','answer_th',null,entry.answer_th],
   ['fallback choice after blank translation','knowledge_entries','answer_th','',entry.answer_th],
  ]
  for(const [name,table,column,value,original] of cases){
   const key=table==='categories'?'category_id':'entry_id',row=table==='categories'?entry.category_id:1
   try{await q(`UPDATE ${table} SET ${column}=$1 WHERE ${key}=$2`,[value,row]);await fail(()=>finish(74,75,thSource),/source changed/)
    assert.deepEqual(await q('SELECT title,updated_at FROM ai_chat_sessions WHERE id=$1',[id(31)]),before)
    assert.equal((await q('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[id(31)]))[0].n,0)
    assert.equal((await q('SELECT response FROM ai_chat_requests WHERE request_id=$1',[id(74)]))[0].response,null)
    report.sourceDriftMatrix.push({case:name,status:'PASS'})
   }finally{await q(`UPDATE ${table} SET ${column}=$1 WHERE ${key}=$2`,[original,row])}
  }
  await fail(()=>exec('DELETE FROM knowledge_entries WHERE entry_id=1'),/foreign key constraint/)
  assert.equal((await q('SELECT count(*)::int n FROM knowledge_entries WHERE entry_id=1'))[0].n,1)
  assert.equal((await q('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[id(31)]))[0].n,0)
  report.sourceDriftMatrix.push({case:'deletion of a bound FAQ is prevented by retained foreign keys',status:'PASS'})
 })
 await check('Forced source-insert failure rolls back messages, session title and cached response',async()=>{await exec("CREATE FUNCTION public.rehearsal_fault() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'isolated source fault';END$$;CREATE TRIGGER rehearsal_fault BEFORE INSERT ON ai_message_sources FOR EACH ROW EXECUTE FUNCTION rehearsal_fault()");const before=await q('SELECT title,updated_at FROM ai_chat_sessions WHERE id=$1',[id(31)]);await fail(()=>finish(74,75,thSource),/isolated source fault/);assert.deepEqual(await q('SELECT title,updated_at FROM ai_chat_sessions WHERE id=$1',[id(31)]),before);assert.equal((await q('SELECT response FROM ai_chat_requests WHERE request_id=$1',[id(74)]))[0].response,null);assert.equal((await q('SELECT count(*)::int n FROM ai_messages WHERE session_id=$1',[id(31)]))[0].n,0);await exec('DROP TRIGGER rehearsal_fault ON ai_message_sources;DROP FUNCTION rehearsal_fault()')})
 await check('Role revocation and expired lease deny completion',async()=>{await exec(`UPDATE profiles SET role='teacher' WHERE id='${id(1)}'`);await fail(()=>finish(74,75,thSource),/forbidden/);await exec(`UPDATE profiles SET role='student' WHERE id='${id(1)}';UPDATE ai_chat_requests SET started_at=clock_timestamp()-interval '91 seconds' WHERE request_id='${id(74)}'`);await fail(()=>finish(74,75,thSource),/invalid attempt/);await exec(`UPDATE ai_chat_requests SET status='failed' WHERE request_id='${id(74)}'`)})
 await check('Language fallback and source-language attribution',async()=>{const old=(await q('SELECT answer_th FROM knowledge_entries WHERE entry_id=1'))[0].answer_th;await exec('UPDATE knowledge_entries SET answer_th=NULL WHERE entry_id=1');await claim(1,31,80,81);const r=await finish(80,81,source);assert.equal(r.requestedLanguage,'th');assert.equal(r.answerLanguage,'en');assert.equal(r.translationFallback,true);await db.query('UPDATE knowledge_entries SET answer_th=$1 WHERE entry_id=1',[old])})
 await check('All three stored answer languages persist exact snapshots',async()=>{for(const [i,lang] of ['en','th','mm'].entries()){await create(2,150+i,1,lang);await claim(2,150+i,160+i,170+i);const src=await snapshot(1,lang),r=await finish(160+i,170+i,src);assert.equal(r.answerLanguage,lang);assert.equal(r.translationFallback,false);assert.deepEqual((await q('SELECT source_snapshot FROM ai_message_sources WHERE message_id=$1',[r.assistantMessage.id]))[0].source_snapshot,src)}})
 await check('Fallback chain and no-answer records fail closed',async()=>{const original=(await q('SELECT answer_en,answer_th,answer_mm FROM knowledge_entries WHERE entry_id=1'))[0];try{for(const [i,lang] of ['th','mm'].entries()){await exec("UPDATE knowledge_entries SET answer_en=''"+(i?",answer_th=''":'')+" WHERE entry_id=1");await create(2,180+i,1,'en');await claim(2,180+i,190+i,195+i);const r=await finish(190+i,195+i,await snapshot(1,lang));assert.equal(r.answerLanguage,lang);assert.equal(r.translationFallback,true)}await exec("UPDATE knowledge_entries SET answer_mm='' WHERE entry_id=1");await fail(()=>create(2,182,1,'en'),/FAQ unavailable/)}finally{await q('UPDATE knowledge_entries SET answer_en=$1,answer_th=$2,answer_mm=$3 WHERE entry_id=1',[original.answer_en,original.answer_th,original.answer_mm])}})
 await check('Shared minute/day quota includes both scopes',async()=>{await exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'");for(let n=0;n<6;n++){const s=n%2?5:32;const r=await claim(1,s,100+n,110+n);assert.equal(r.state,'claimed');await db.query("UPDATE ai_chat_requests SET status='failed' WHERE request_id=$1",[id(100+n)])}assert.equal((await claim(1,5,120,121)).state,'limited');assert.equal((await claim(1,32,122,123)).state,'limited');await exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days';INSERT INTO ai_usage_events(student_id,created_at) SELECT '"+id(1)+"',clock_timestamp()-interval '1 hour' FROM generate_series(1,100)");assert.equal((await claim(1,32,124,125)).state,'limited')})
 await check('Concurrent FAQ editing waits for atomic completion and cannot rewrite captured source or replay',async()=>{
  await exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'");await create(2,240);await claim(2,240,245,246)
  const source=await snapshot(), a=new pg.Client({host:'127.0.0.1',port:55442,user:'postgres',password,database:'postgres'}), b=new pg.Client({host:'127.0.0.1',port:55442,user:'postgres',password,database:'postgres'})
  await a.connect();await b.connect()
  try{
   await a.query('BEGIN;SET LOCAL ROLE service_role');await b.query('BEGIN')
   const saved=(await a.query('SELECT finish_campus_ai_request($1,$2,$3,$4,$5) r',[id(245),id(246),'Isolated protected answer',source,'grounded'])).rows[0].r
   const pid=(await b.query('SELECT pg_backend_pid() pid')).rows[0].pid
   const waiting=b.query("UPDATE knowledge_entries SET title=title||' concurrent edit' WHERE entry_id=1");waiting.catch(()=>{})
   let blocked=false;for(let n=0;n<50;n++){if((await q('SELECT cardinality(pg_blocking_pids($1))>0 b',[pid]))[0].b){blocked=true;break}await new Promise(resolve=>setTimeout(resolve,10))}
   assert.equal(blocked,true);await a.query('COMMIT');await waiting;await b.query('COMMIT')
   assert.deepEqual((await q('SELECT source_snapshot FROM ai_message_sources WHERE message_id=$1',[saved.assistantMessage.id]))[0].source_snapshot,source)
   assert.deepEqual((await claim(2,240,245,247)).response,saved)
   report.sourceCompletionConcurrency={editBlockedUntilCommit:true,snapshotUnchangedAfterEdit:true,cachedReplayUnchanged:true}
  }finally{await a.query('ROLLBACK');await b.query('ROLLBACK');await a.end();await b.end();await q('UPDATE knowledge_entries SET title=$1 WHERE entry_id=1',[source.title])}
 })
 if(process.argv.includes('--application')){const {applicationChecks}=await import('./helpers/campus-application.mjs');report.application=await applicationChecks(db,id)}
 await check('Operational rollback disables campus RPCs but retains all conversation/source data',async()=>{const before=await q('SELECT id,content FROM ai_messages ORDER BY id'), sources=await q('SELECT * FROM ai_message_sources ORDER BY message_id');await exec('BEGIN');await fail(()=>exec('ALTER TABLE ai_chat_sessions ALTER COLUMN subject_id SET NOT NULL'),/contains null values/);await exec('ROLLBACK');await exec('REVOKE EXECUTE ON FUNCTION create_campus_ai_session(uuid,uuid,integer,text),finish_campus_ai_request(uuid,uuid,text,jsonb,text) FROM service_role');await fail(()=>create(1,999),/permission denied/);assert.deepEqual(await q('SELECT id,content FROM ai_messages ORDER BY id'),before);assert.deepEqual(await q('SELECT * FROM ai_message_sources ORDER BY message_id'),sources);assert.ok(before.length>oldMessages.length);assert.ok((await as('authenticated',id(1),()=>q('SELECT title FROM ai_message_sources'))).length>0);await exec("UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 days'");assert.equal((await claim(1,5,990,991)).state,'claimed');const legacy=(await as('service_role','',()=>q('SELECT finish_ai_request($1,$2,$3,false) r',[id(990),id(991),'Subject still available after campus rollback'])))[0].r;assert.deepEqual(Object.keys(legacy).sort(),['content','needsTeacher','userMessage','assistantMessage'].sort());report.rollback={newWritesDisabled:true,allOldAndNewMessagesRetained:true,sourceEvidenceRetained:true,destructiveConstraintReversalRejected:true,legacySubjectCompletionAfterRollback:true,compatibleApplicationReader:report.application?'PASS_ISOLATED_HANDLER_AND_HISTORY_READER':'NOT_RUN_USE_APPLICATION_FLAG',localDirectory:directory}})
 await check('Original 351 knowledge hashes preserved',async()=>{report.after=await kb();assert.deepEqual(report.after,report.before)})
} catch(e) { report.error={message:e.message,code:e.code,context:e.where};process.exitCode=1 }
finally {report.finishedAt=new Date().toISOString();writeFileSync('/private/tmp/campus-rehearsal.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({version:report.version,pass:results.filter(r=>r.status==='PASS').length,fail:results.filter(r=>r.status==='FAIL').length,error:report.error}));await db.close()}
