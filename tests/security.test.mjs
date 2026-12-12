import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const id = n => `00000000-0000-4000-8000-${String(n).padStart(12,'0')}`
for (const upgrade of [false,true]) test(`${upgrade ? '005 upgrade from earlier 004' : 'corrected 004 fresh path'} enforces authorization, atomic persistence and preserves knowledge`, async () => {
 const db = new PGlite()
 try {
 await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
 CREATE SCHEMA auth;
 CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,raw_user_meta_data jsonb);
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 GRANT USAGE ON SCHEMA public,auth TO anon,authenticated,service_role;
 GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated,service_role;
 CREATE PUBLICATION supabase_realtime;`)
 await db.exec(readFileSync('supabase/migrations/001_initial_schema.sql','utf8'))
 await db.exec(readFileSync('supabase/migrations/002_ai_chat_sessions_student_delete.sql','utf8'))
 await db.exec(readFileSync('supabase/migrations/003_knowledge_base.sql','utf8'))
 const snapshot = async () => (await db.query(`SELECT 'categories' AS name,jsonb_agg(to_jsonb(t) ORDER BY category_id)::text AS data FROM categories t UNION ALL SELECT 'entries',jsonb_agg(to_jsonb(t) ORDER BY entry_id)::text FROM knowledge_entries t UNION ALL SELECT 'keywords',jsonb_agg(to_jsonb(t) ORDER BY keyword_id)::text FROM keywords t ORDER BY name`)).rows
 const before = await snapshot()
 await db.exec("CREATE SCHEMA supabase_migrations;CREATE TABLE supabase_migrations.schema_migrations(version text PRIMARY KEY);INSERT INTO supabase_migrations.schema_migrations VALUES('001'),('002'),('003');")
 await db.exec(readFileSync('docs/phase1-preflight.sql','utf8'))
 // Supabase default grants, reproduced explicitly rather than relying on owner access.
 await db.exec('GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO anon,authenticated,service_role;')
 // Simulate drift: column ACLs and default function grants survive ordinary table REVOKE.
 await db.exec(`GRANT SELECT(email),UPDATE(role) ON profiles TO authenticated;
 GRANT UPDATE(content,sender_id) ON direct_messages TO authenticated;
 GRANT SELECT(email),UPDATE(role) ON profiles TO PUBLIC;
 ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO anon,authenticated,service_role;
 ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT,INSERT,UPDATE,DELETE ON TABLES TO anon,authenticated,service_role;`)
 if (upgrade) {
 await db.exec(readFileSync('tests/fixtures/004_phase1_security_original.sql','utf8'))
 await db.exec(readFileSync('supabase/migrations/005_phase1_security_patch.sql','utf8'))
 } else {
 await db.exec(readFileSync('supabase/migrations/004_phase1_security.sql','utf8'))
 await db.exec(readFileSync('supabase/migrations/005_phase1_security_patch.sql','utf8'))
 }
 assert.deepEqual(await snapshot(),before)
 const post = await db.exec(readFileSync('docs/phase1-postflight.sql','utf8'))
 for (const result of post) for (const row of result.rows ?? []) assert.ok(!String(row.result ?? '').startsWith('FAIL'),JSON.stringify(row))
 const as = async (role, user, sql) => {
  await db.exec(`SET ROLE ${role}; SELECT set_config('request.jwt.claim.sub','${user ?? ''}',false);`)
  try { return await db.query(sql) } finally { await db.exec('RESET ROLE') }
 }
 const denied = async (role,user,sql) => { await assert.rejects(as(role,user,sql)) }
 await db.exec(`INSERT INTO auth.users VALUES('${id(1)}','a@example.test','{"role":"teacher"}'),('${id(2)}','b@example.test','{}'),('${id(3)}','t@example.test','{}'); UPDATE profiles SET role='teacher' WHERE id='${id(3)}';`)
 assert.equal((await db.query(`SELECT role FROM profiles WHERE id='${id(1)}'`)).rows[0].role,'student')
 await denied('authenticated',id(1),`UPDATE profiles SET role='teacher' WHERE id='${id(1)}'`)
 await denied('authenticated',id(1),`SELECT email FROM profiles`)
 await denied('anon',null,'SELECT id FROM profiles')
 await denied('authenticated',id(1),`INSERT INTO subjects(id,teacher_id,name) VALUES('${id(4)}','${id(1)}','forged')`)
 await as('authenticated',id(3),`INSERT INTO subjects(id,teacher_id,name) VALUES('${id(4)}','${id(3)}','course')`)
 await denied('authenticated',id(1),`INSERT INTO conversations(student_id,teacher_id,subject_id) VALUES('${id(1)}','${id(2)}','${id(4)}')`)
 await as('authenticated',id(1),`INSERT INTO conversations(id,student_id,teacher_id,subject_id) VALUES('${id(5)}','${id(1)}','${id(3)}','${id(4)}')`)
 await denied('authenticated',id(1),`UPDATE conversations SET teacher_id='${id(2)}' WHERE id='${id(5)}'`)
 await as('authenticated',id(1),`INSERT INTO direct_messages(id,conversation_id,sender_id,content) VALUES('${id(6)}','${id(5)}','${id(1)}','hello')`)
 await denied('authenticated',id(1),`INSERT INTO direct_messages(conversation_id,sender_id,content,created_at) VALUES('${id(5)}','${id(1)}','forged time','2099-01-01')`)
 await denied('authenticated',id(3),`UPDATE direct_messages SET content='forged' WHERE id='${id(6)}'`)
 await denied('authenticated',id(3),`UPDATE direct_messages SET sender_id='${id(3)}' WHERE id='${id(6)}'`)
 await denied('authenticated',id(1),`INSERT INTO direct_messages(conversation_id,sender_id,content) VALUES('${id(5)}','${id(3)}','forged')`)
 assert.equal((await as('authenticated',id(1),`UPDATE direct_messages SET is_read=true WHERE id='${id(6)}' RETURNING id`)).rows.length,0)
 await as('authenticated',id(3),`UPDATE direct_messages SET is_read=true WHERE id='${id(6)}'`)
 assert.equal((await as('authenticated',id(2),'SELECT * FROM direct_messages')).rows.length,0)
 await as('authenticated',id(1),`INSERT INTO ai_chat_sessions(id,student_id,subject_id) VALUES('${id(7)}','${id(1)}','${id(4)}')`)
 await denied('authenticated',id(1),`INSERT INTO ai_messages(session_id,role,content) VALUES('${id(7)}','assistant','forged')`)
 await denied('authenticated',id(2),`SELECT claim_ai_request('${id(8)}','${id(7)}','hi','${id(9)}')`)
 const claim = async (request,attempt,message='hi') => (await as('authenticated',id(1),`SELECT claim_ai_request('${id(request)}','${id(7)}','${message}','${id(attempt)}') AS result`)).rows[0].result
 assert.equal((await claim(8,9)).state,'claimed')
 assert.equal((await claim(8,9)).state,'busy')
 assert.equal((await claim(8,10,'changed')).state,'conflict')
 await denied('authenticated',id(1),`SELECT finish_ai_request('${id(8)}','${id(9)}','answer',false)`)
 // Missing profiles fail closed; completed requests revalidate trusted authorization.
 await denied('authenticated',id(99),`SELECT claim_ai_request('${id(80)}','${id(7)}','hi','${id(81)}')`)
 for (const text of ['NULL', "''", "E' \t\n\r '", "U&'\\00A0\\2003'", "repeat('x',12001)"]) {
  await denied('service_role',null,`SELECT finish_ai_request('${id(8)}','${id(9)}',${text},false)`)
 }
 await denied('service_role',null,`SELECT finish_ai_request('${id(8)}',NULL,'answer',false)`)
 await db.exec(`UPDATE profiles SET role='teacher' WHERE id='${id(1)}'`)
 await denied('service_role',null,`SELECT finish_ai_request('${id(8)}','${id(9)}','answer',false)`)
 await db.exec(`UPDATE profiles SET role='student' WHERE id='${id(1)}'; UPDATE ai_chat_sessions SET student_id='${id(2)}' WHERE id='${id(7)}'`)
 await denied('service_role',null,`SELECT finish_ai_request('${id(8)}','${id(9)}','answer',false)`)
 await db.exec(`UPDATE ai_chat_sessions SET student_id='${id(1)}' WHERE id='${id(7)}'`)
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_messages')).rows[0].n,0)
 for (const [fn,permissions] of [
  ['current_app_role()', [false,true,false]],
  ['can_view_profile(uuid)', [false,true,false]],
  ['claim_ai_request(uuid,uuid,text,uuid)', [false,true,false]],
  ['finish_ai_request(uuid,uuid,text,boolean)', [false,false,true]],
  ['handle_new_user()', [false,false,false]], ['touch_conversation()', [false,false,false]],
 ]) {
  for (const [index,role] of ['anon','authenticated','service_role'].entries()) {
   assert.equal((await db.query(`SELECT has_function_privilege('${role}','public.${fn}','EXECUTE') AS allowed`)).rows[0].allowed,permissions[index],`${role} ${fn}`)
  }
 }
 await db.exec("ALTER TABLE auth.users ADD COLUMN email_confirmed_at timestamptz;UPDATE auth.users SET email_confirmed_at=now()")
 const provision=readFileSync('docs/phase1-provision-development-teacher.sql','utf8').replaceAll('00000000-0000-0000-0000-000000000000',id(3)).replaceAll('REPLACE_WITH_VERIFIED_TEST_ACCOUNT_EMAIL','t@example.test').replace('development_project_confirmed boolean := false','development_project_confirmed boolean := true')
 // Replace declarations only; keep guards checking the sentinel placeholders.
 const validProvision=provision.replace(`IF target_id='${id(3)}'`,"IF target_id='00000000-0000-0000-0000-000000000000'").replace("OR expected_email='t@example.test'","OR expected_email='REPLACE_WITH_VERIFIED_TEST_ACCOUNT_EMAIL'")
 await db.exec(validProvision)
 await denied('authenticated',id(1),'SELECT * FROM profiles')
 await as('authenticated',id(1),`SELECT id,full_name,role,avatar_url,created_at,updated_at FROM profiles WHERE id='${id(1)}'`)
 // Teacher course edits, student directory projections, and inbox joins still work.
 await as('authenticated',id(3),`UPDATE subjects SET description='updated' WHERE id='${id(4)}'`)
 await as('authenticated',id(3),`INSERT INTO subject_info(id,subject_id,title,content) VALUES('${id(40)}','${id(4)}','Exam','Teacher data')`)
 await as('authenticated',id(3),`UPDATE subject_info SET content='Revised' WHERE id='${id(40)}'`)
 assert.equal((await as('authenticated',id(3),`SELECT c.id,p.id,p.full_name FROM conversations c JOIN profiles p ON p.id=c.student_id WHERE c.teacher_id='${id(3)}'`)).rows.length,1)
 assert.equal((await as('authenticated',id(1),`SELECT s.id,p.full_name FROM subjects s JOIN profiles p ON p.id=s.teacher_id`)).rows.length,1)
 await as('authenticated',id(3),`INSERT INTO direct_messages(id,conversation_id,sender_id,content) VALUES('${id(42)}','${id(5)}','${id(3)}','teacher reply')`)
 await as('authenticated',id(1),`UPDATE direct_messages SET is_read=true WHERE id='${id(42)}'`)
 assert.equal((await as('authenticated',id(3),`DELETE FROM subject_info WHERE id='${id(40)}' RETURNING id`)).rows.length,1)
 await as('authenticated',id(3),`INSERT INTO subjects(id,teacher_id,name) VALUES('${id(43)}','${id(3)}','Disposable test course')`)
 assert.equal((await as('authenticated',id(3),`DELETE FROM subjects WHERE id='${id(43)}' RETURNING id`)).rows.length,1)
 // Failure after the first insert must roll back both messages and request completion.
 await db.exec(`CREATE FUNCTION fail_assistant() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.role='assistant' THEN RAISE EXCEPTION 'simulated write failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER simulated_failure BEFORE INSERT ON ai_messages FOR EACH ROW EXECUTE FUNCTION fail_assistant();`)
 await denied('service_role',null,`SELECT finish_ai_request('${id(8)}','${id(9)}','answer',false)`)
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_messages')).rows[0].n,0)
 await db.exec('DROP TRIGGER simulated_failure ON ai_messages;')
 const completed = (await as('service_role',null,`SELECT finish_ai_request('${id(8)}','${id(9)}','answer',false) AS result`)).rows[0].result
 assert.ok(completed.userMessage.id); assert.ok(completed.assistantMessage.id)
 assert.equal((await claim(8,10)).state,'complete')
 await denied('service_role',null,`SELECT finish_ai_request('${id(8)}','${id(9)}','duplicate',false)`)
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_messages')).rows[0].n,2)
 // Each retry consumes budget even when the same idempotency key is reused.
 for (let i=0;i<5;i++) {
  assert.equal((await claim(11,12)).state,'claimed')
  await as('service_role',null,`UPDATE ai_chat_requests SET status='failed' WHERE request_id='${id(11)}'`)
 }
 assert.equal((await claim(11,12)).state,'limited')
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_usage_events')).rows[0].n,6)
 // Isolate the daily ceiling from the minute ceiling, then prove expiry restores
 // access. This transaction is only in the disposable local test database.
 await db.exec('BEGIN')
 try {
  await db.exec(`UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '2 hours'; INSERT INTO ai_usage_events(student_id,created_at) SELECT '${id(1)}',clock_timestamp()-interval '2 hours' FROM generate_series(1,94)`)
  assert.equal((await claim(11,12)).state,'limited')
  assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_usage_events')).rows[0].n,100)
  await db.exec(`UPDATE ai_usage_events SET created_at=clock_timestamp()-interval '25 hours'`)
  assert.equal((await claim(11,12)).state,'claimed')
 } finally { await db.exec('ROLLBACK') }
 // Exercise a history longer than twenty turns using the route's ordering.
 await db.exec(`INSERT INTO ai_messages(session_id,role,content,created_at) SELECT '${id(7)}',CASE WHEN n%2=0 THEN 'assistant' ELSE 'user' END,n::text,'2030-01-01'::timestamptz+n*interval '1 second' FROM generate_series(1,30) n`)
 const latest=(await as('authenticated',id(1),`SELECT role,content FROM ai_messages WHERE session_id='${id(7)}' ORDER BY created_at DESC,id DESC LIMIT 20`)).rows.reverse()
 assert.equal(latest.length,20);assert.equal(latest[0].content,'11');assert.equal(latest.at(-1).content,'30')
 // Session deletion removes its text ledger, not usage budget; account deletion
 // removes usage records too. ALL test deletions are in this disposable database.
 await db.exec(`DELETE FROM ai_chat_sessions WHERE id='${id(7)}'`)
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_chat_requests')).rows[0].n,0)
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_usage_events')).rows[0].n,6)
 await db.exec(`DELETE FROM auth.users WHERE id='${id(1)}'`)
 assert.equal((await db.query('SELECT count(*)::int AS n FROM ai_usage_events')).rows[0].n,0)
 assert.deepEqual(await snapshot(),before)
 } finally { await db.close() }
})
