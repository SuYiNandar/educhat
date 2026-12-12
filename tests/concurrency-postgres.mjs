// REAL two-backend PostgreSQL regression. Always creates a new temporary cluster;
// never accepts a live DATABASE_URL. Optional binaries are installed outside the repo.
// PHASE1_PG_TEST_ROOT=/private/tmp/phase1-pg-review node tests/concurrency-postgres.mjs
import assert from 'node:assert/strict'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { randomUUID } from 'node:crypto'
const root = process.env.PHASE1_PG_TEST_ROOT
if (!root) throw new Error('Set PHASE1_PG_TEST_ROOT to a temporary install of embedded-postgres@17.12.0-beta.19 and pg')
const { default: EmbeddedPostgres } = await import(pathToFileURL(join(resolve(root),'node_modules/embedded-postgres/dist/index.js')))
const { default: pg } = await import(pathToFileURL(join(resolve(root),'node_modules/pg/lib/index.js')))
const dir = await mkdtemp(join(tmpdir(),'phase1-concurrency-'))
const password = randomUUID() // Ephemeral local-only test credential; never printed.
const port = 55439
const server = new EmbeddedPostgres({ databaseDir: join(dir,'db'),user:'postgres',password,port,persistent:true,autoRehydrateSymlinks:true,postgresFlags:['-h','127.0.0.1'],onLog:()=>{},onError:()=>{} })
const clients = []
const id = n => `00000000-0000-4000-8000-${String(n).padStart(12,'0')}`
try {
 await server.initialise();await server.start()
 const connect = async()=>{const c=new pg.Client({host:'127.0.0.1',port,user:'postgres',password,database:'postgres'});await c.connect();clients.push(c);return c}
 const owner=await connect(), a=await connect(), b=await connect()
 assert.equal(Math.floor(Number((await owner.query('SHOW server_version_num')).rows[0].server_version_num)/10000),17,'test must use PostgreSQL 17')
 await owner.query(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role BYPASSRLS;CREATE SCHEMA auth;
 CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,raw_user_meta_data jsonb);
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 GRANT USAGE ON SCHEMA public,auth TO anon,authenticated,service_role;CREATE PUBLICATION supabase_realtime;`)
 for (const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql']) await owner.query(await readFile(`supabase/migrations/${f}`,'utf8'))
 await owner.query(await readFile('tests/fixtures/supabase-default-grants.sql','utf8'))
 await owner.query(await readFile('tests/fixtures/004_phase1_security_original.sql','utf8'))
 const kbBefore=(await owner.query("SELECT md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)) AS hash FROM public.knowledge_entries t")).rows
 assert.equal((await owner.query("SELECT has_table_privilege('authenticated','public.categories','TRUNCATE') AS allowed,has_table_privilege('authenticated','public.categories','MAINTAIN') AS maintain")).rows[0].maintain,true)
 const sequenceBefore=(await owner.query('SELECT last_value,is_called FROM public.categories_category_id_seq')).rows
 await owner.query(await readFile('supabase/migrations/005_phase1_security_patch.sql','utf8'))
 assert.deepEqual((await owner.query("SELECT md5(string_agg(to_jsonb(t)::text,'|' ORDER BY entry_id)) AS hash FROM public.knowledge_entries t")).rows,kbBefore)
 assert.deepEqual((await owner.query('SELECT last_value,is_called FROM public.categories_category_id_seq')).rows,sequenceBefore)

 const post=await owner.query(await readFile('docs/phase1-patch-postflight.sql','utf8'))
 for(const result of post) for(const row of result.rows??[]) assert.ok(!['FAIL','BLOCK'].includes(row.status),JSON.stringify(row))
 await owner.query(`INSERT INTO auth.users VALUES('${id(1)}','a@example.test','{}'),('${id(2)}','b@example.test','{}'),('${id(3)}','t@example.test','{}');
 UPDATE profiles SET role='teacher' WHERE id='${id(3)}';INSERT INTO subjects(id,teacher_id,name) VALUES('${id(4)}','${id(3)}','course');
 INSERT INTO ai_chat_sessions(id,student_id,subject_id) VALUES('${id(5)}','${id(1)}','${id(4)}'),('${id(6)}','${id(2)}','${id(4)}');`)
 // Both transactions start before the row exists. A holds its claim uncommitted;
 // B must block on the request lock, then return conflict after A commits.
 await a.query(`BEGIN;SET LOCAL ROLE authenticated;SELECT set_config('request.jwt.claim.sub','${id(1)}',true)`)
 await b.query(`BEGIN;SET LOCAL ROLE authenticated;SELECT set_config('request.jwt.claim.sub','${id(2)}',true)`)
 const bPid=(await b.query('SELECT pg_backend_pid() AS pid')).rows[0].pid
 assert.equal((await a.query(`SELECT claim_ai_request('${id(7)}','${id(5)}','owner question','${id(8)}') AS r`)).rows[0].r.state,'claimed')
 const before=(await owner.query('SELECT * FROM ai_chat_requests')).rows[0] // invisible until A commits
 assert.equal(before,undefined)
 let resolved=false
 const collision=b.query(`SELECT claim_ai_request('${id(7)}','${id(6)}','other user question','${id(9)}') AS r`).then(r=>{resolved=true;return r})
 // Wait for actual backend lock evidence, not merely elapsed-time assertions.
 let blocked=false
 for(let i=0;i<100;i++) {
  const state=(await owner.query('SELECT wait_event_type,wait_event FROM pg_stat_activity WHERE pid=$1',[bPid])).rows[0]
  if(state?.wait_event_type==='Lock' && state.wait_event==='advisory'){blocked=true;break}
  await new Promise(r=>setTimeout(r,20))
 }
 assert.ok(blocked,'second backend must block on the global request advisory lock');assert.equal(resolved,false)
 await a.query('COMMIT')
 const committed=(await owner.query('SELECT * FROM ai_chat_requests')).rows[0]
 assert.equal((await collision).rows[0].r.state,'conflict');await b.query('COMMIT')
 assert.deepEqual((await owner.query('SELECT * FROM ai_chat_requests')).rows[0],committed)
 assert.equal(committed.student_id,id(1));assert.equal(committed.session_id,id(5));assert.equal(committed.attempt_id,id(8));assert.equal(committed.status,'pending')
 assert.equal((await owner.query('SELECT count(*)::int AS n FROM ai_usage_events')).rows[0].n,1)
 console.log('PASS: PostgreSQL 17 two-backend cross-user collision blocked, returned conflict, and preserved every owner row field and usage budget.')
} finally {
 await Promise.allSettled(clients.map(c=>c.query('ROLLBACK')))
 await Promise.allSettled(clients.map(c=>c.end()))
 await server.stop().catch(()=>{})
 // Retain the isolated temporary cluster for inspection. No existing records deleted.
}
