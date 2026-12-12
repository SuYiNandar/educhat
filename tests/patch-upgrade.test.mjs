import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
const read=f=>readFileSync(f,'utf8')
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`
const tables=['profiles','subjects','subject_info','ai_chat_sessions','ai_messages','conversations','direct_messages','categories','knowledge_entries','keywords','ai_chat_requests','ai_usage_events']
const baseline=async db=>Object.fromEntries(await Promise.all(tables.map(async table=>[table,(await db.query(`SELECT to_jsonb(t) AS row FROM public.${table} t ORDER BY to_jsonb(t)::text`)).rows])))
for(const version of ['original','corrected'])test(`005 preserves populated ${version} 004 and verifies complete target schema`,async()=>{
 const db=new PGlite()
 try {
  await db.exec(read('tests/fixtures/bootstrap.sql'))
  for(const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql']) await db.exec(read('supabase/migrations/'+f))
  await db.exec(read('tests/fixtures/supabase-default-grants.sql'))
  await db.exec(read(version==='original'?'tests/fixtures/004_phase1_security_original.sql':'supabase/migrations/004_phase1_security.sql'))
  await db.exec(`INSERT INTO auth.users VALUES('${id(101)}','student@example.test','{}'),('${id(102)}','teacher@example.test','{}');UPDATE profiles SET role='teacher' WHERE id='${id(102)}';
 INSERT INTO subjects(id,teacher_id,name) VALUES('${id(103)}','${id(102)}','Existing course');
 INSERT INTO subject_info(subject_id,title,content) VALUES('${id(103)}','Existing info','Preserve this');
 INSERT INTO ai_chat_sessions(id,student_id,subject_id) VALUES('${id(104)}','${id(101)}','${id(103)}');
 INSERT INTO ai_messages(session_id,role,content) VALUES('${id(104)}','user','Existing user turn'),('${id(104)}','assistant','Existing assistant turn');
 INSERT INTO conversations(id,student_id,teacher_id,subject_id) VALUES('${id(105)}','${id(101)}','${id(102)}','${id(103)}');
 INSERT INTO direct_messages(conversation_id,sender_id,content) VALUES('${id(105)}','${id(102)}','Existing reply');
 INSERT INTO ai_chat_requests(request_id,student_id,session_id,message,status,attempt_id,response) VALUES('${id(106)}','${id(101)}','${id(104)}','Existing complete request','complete','${id(107)}','{"content":"Existing response"}'),('${id(108)}','${id(101)}','${id(104)}','Existing pending request','pending','${id(109)}',NULL);
 INSERT INTO ai_usage_events(student_id,created_at) VALUES('${id(101)}','2026-01-01'),('${id(101)}','2026-01-01');`)
  await db.exec("CREATE SCHEMA supabase_migrations;CREATE TABLE supabase_migrations.schema_migrations(version text PRIMARY KEY,name text);INSERT INTO supabase_migrations.schema_migrations VALUES('004','older_phase1_security')")
  const historyBefore=(await db.query("SELECT * FROM supabase_migrations.schema_migrations")).rows
  const sequenceBefore=(await db.query('SELECT last_value,is_called FROM public.categories_category_id_seq')).rows
  assert.equal((await db.query("SELECT has_table_privilege('authenticated','public.categories','TRUNCATE') AS allowed")).rows[0].allowed,true)
  assert.equal((await db.query("SELECT has_table_privilege('authenticated','public.categories','MAINTAIN') AS allowed")).rows[0].allowed,true)
  const before=await baseline(db)
  const pre=await db.exec(read('docs/phase1-patch-preflight.sql'))
  const rows=pre.flatMap(r=>r.rows??[])
  assert.ok(rows.some(r=>r.section==='03_FUNCTIONS'&&r.details.definition))
  if(version==='original')for(const field of ['fail_closed_check','request_lock_check','safe_conflict_check'])assert.equal(rows[0][field],'NO')
  await db.exec(read('supabase/migrations/005_phase1_security_patch.sql'))
  assert.deepEqual(await baseline(db),before)
  assert.deepEqual((await db.query('SELECT last_value,is_called FROM public.categories_category_id_seq')).rows,sequenceBefore)
  for(const role of ['anon','authenticated','service_role'])for(const privilege of ['TRUNCATE','MAINTAIN','INSERT','UPDATE','DELETE','REFERENCES','TRIGGER']) {
   assert.equal((await db.query(`SELECT has_table_privilege('${role}','public.categories','${privilege}') AS allowed`)).rows[0].allowed,false)
  }
  await db.exec('BEGIN;SET LOCAL ROLE authenticated')
  await assert.rejects(db.exec('TRUNCATE public.keywords,public.knowledge_entries,public.categories'),e=>e.code==='42501')
  await db.exec('ROLLBACK')
  assert.deepEqual(await baseline(db),before)
  assert.deepEqual((await db.query("SELECT * FROM supabase_migrations.schema_migrations")).rows,historyBefore)
  const post=await db.exec(read('docs/phase1-patch-postflight.sql'))
  for(const row of post.flatMap(r=>r.rows??[])) {
   assert.notEqual(row.status,'FAIL',JSON.stringify(row));assert.notEqual(row.status,'BLOCK',JSON.stringify(row))
   assert.equal(row.fail_closed_check,'YES');assert.equal(row.request_lock_check,'YES');assert.equal(row.safe_conflict_check,'YES')
  }
 } finally {await db.close()}
})

test('005 aborts transactionally on unverified function drift without changing records or grants',async()=>{
 const db=new PGlite()
 try {
  await db.exec(read('tests/fixtures/bootstrap.sql'))
  for(const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql'])await db.exec(read('supabase/migrations/'+f))
  await db.exec(read('tests/fixtures/004_phase1_security_original.sql'))
  await db.exec(`CREATE OR REPLACE FUNCTION public.current_app_role() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT 'student'::text $$; GRANT SELECT(email),UPDATE(role) ON public.profiles TO authenticated;`)
  const before=await baseline(db)
  await assert.rejects(db.exec(read('supabase/migrations/005_phase1_security_patch.sql')),/Unverified function definition/)
  await db.exec('ROLLBACK')
  assert.deepEqual(await baseline(db),before)
  assert.equal((await db.query("SELECT has_column_privilege('authenticated','public.profiles','role','UPDATE') AS allowed")).rows[0].allowed,true)
 } finally {await db.close()}
})

test('005 refuses inherited global maintenance rights without touching data',async()=>{
 const db=new PGlite()
 try {
  await db.exec(read('tests/fixtures/bootstrap.sql'))
  for(const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql'])await db.exec(read('supabase/migrations/'+f))
  await db.exec(read('tests/fixtures/004_phase1_security_original.sql'))
  await db.exec('GRANT pg_maintain TO authenticated')
  const before=await baseline(db)
  await assert.rejects(db.exec(read('supabase/migrations/005_phase1_security_patch.sql')),/global pg_maintain/)
  await db.exec('ROLLBACK')
  assert.deepEqual(await baseline(db),before)
 } finally {await db.close()}
})
