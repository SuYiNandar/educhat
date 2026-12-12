// Controlled incident reproductions in NEW local PostgreSQL 17 databases only.
// Never reads DATABASE_URL or accepts a live endpoint. Never edits migration 005.
import assert from 'node:assert/strict'
import {mkdtemp,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'
import {parseLivePreflight} from './helpers/live-preflight.mjs'
import {restoreLivePreflight} from './helpers/restore-live-preflight.mjs'
const root=process.env.PHASE1_PG_TEST_ROOT
if(!root)throw Error('Set PHASE1_PG_TEST_ROOT to the temporary PostgreSQL test package install')
const {default:EmbeddedPostgres}=await import(pathToFileURL(join(resolve(root),'node_modules/embedded-postgres/dist/index.js')))
const {default:pg}=await import(pathToFileURL(join(resolve(root),'node_modules/pg/lib/index.js')))
const dir=await mkdtemp(join(tmpdir(),'phase1-incident-')),password=randomUUID(),port=55441
const server=new EmbeddedPostgres({databaseDir:join(dir,'db'),user:'cluster_admin',password,port,persistent:true,autoRehydrateSymlinks:true,postgresFlags:['-h','127.0.0.1'],onLog:()=>{},onError:()=>{}})
const clients=[]
const connect=async database=>{const c=new pg.Client({host:'127.0.0.1',port,user:'cluster_admin',password,database});await c.connect();clients.push(c);return c}
const sql=await readFile('supabase/migrations/005_phase1_security_patch.sql','utf8')
const recovery=await readFile('docs/phase1-005-recovery-inspection.sql','utf8')
const marker='DO $$ DECLARE t text; n bigint; h text; before record; BEGIN'
const at=sql.lastIndexOf(marker);assert.ok(at>0)
const finalCheck=sql.slice(at,sql.lastIndexOf('COMMIT;'))
const exported=parseLivePreflight(await readFile('docs/live-patch-preflight-result.txt','utf8'))
const oldHash=exported.find(r=>r.object==='claim_ai_request(uuid,uuid,text,uuid)').details.body_hash
const correctedHash='b8ce139a621fe0b9deaa9daa3021da1c'
const hash=async c=>(await c.query("SELECT md5(prosrc) AS hash FROM pg_proc WHERE oid='public.claim_ai_request(uuid,uuid,text,uuid)'::regprocedure")).rows[0].hash
const inspect=async c=>(await c.query(recovery)).rows
const decision=rows=>rows.find(r=>r.section==='99_RECOVERY_DECISION')
const unchangedKnowledge=rows=>{
 const knowledge=rows.filter(r=>r.section==='12_DATA_BASELINE'&&['categories','knowledge_entries','keywords'].includes(r.object))
 assert.equal(knowledge.length,3);assert.ok(knowledge.every(r=>r.status==='PASS'))
 assert.equal(rows.filter(r=>r.section==='29_KNOWLEDGE_SEQUENCE'&&r.status==='PASS').length,3)
}
try{
 await server.initialise();await server.start()
 const admin=await connect('postgres')
 assert.equal(Math.floor(Number((await admin.query('SHOW server_version_num')).rows[0].server_version_num)/10000),17)
 await admin.query('CREATE ROLE postgres NOSUPERUSER BYPASSRLS; CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS')
 const setup=async name=>{
  await admin.query(`CREATE DATABASE ${name} OWNER postgres`)
  const c=await connect(name);await c.query('SET ROLE postgres')
  const bootstrap=(await readFile('tests/fixtures/bootstrap.sql','utf8')).replace(/CREATE ROLE[^;]*;/g,'')
  await c.query(bootstrap)
  for(const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql'])await c.query(await readFile('supabase/migrations/'+f,'utf8'))
  await c.query(await readFile('tests/fixtures/004_phase1_security_original.sql','utf8'))
  await restoreLivePreflight(c,exported)
  const observer=await connect(name);await observer.query('SET ROLE postgres')
  return {c,observer}
 }
 // A: Loss of scratch relation BEFORE COMMIT in one real transaction cannot
 // leave newly committed function bodies. Error rolls back the whole transaction.
 {
  const {c,observer}=await setup('incident_atomic')
  const faulty=sql.slice(0,at)+'DROP TABLE pg_temp.phase1_005_preservation;\n'+sql.slice(at)
  await assert.rejects(c.query(faulty),e=>e.code==='42P01')
  assert.equal(await hash(observer),oldHash,'independent backend must still see old committed body')
  await c.query('ROLLBACK')
  const current=await inspect(observer);unchangedKnowledge(current)
  assert.equal(decision(current).status,'NEEDS_REVIEW')
  console.log('PASS A: preservation failure inside a single transaction rolls back code/security changes; independent backend sees old claim hash.')
 }
 // B: Deliberate early COMMIT is a TEST-ONLY variant, never a recovery instruction.
 // The target DDL commits, snapshot drops, then final verification fails exactly
 // like the reported pattern. This does not establish the original receipt.
 {
  const {c,observer}=await setup('incident_early_commit')
  await c.query(sql.slice(0,at)+'COMMIT;')
  await assert.rejects(c.query(finalCheck),e=>e.code==='42P01')
  assert.equal(await hash(observer),correctedHash)
  const current=await inspect(observer);unchangedKnowledge(current)
  assert.equal(decision(current).status,'TARGET_SATISFIED_RECEIPT_UNVERIFIED')
  assert.equal(decision(current).details.original_preservation_receipt_verified,false)
  assert.equal(decision(current).details.migration_005_success_recorded,false)
  console.log('PASS B: early commit reproduces missing snapshot plus corrected committed hash; all current target checks pass but receipt remains unverified.')
 }
 // C: Running only the final check again AFTER a fully successful original run
 // produces the same error. Error text alone cannot distinguish B from C.
 {
  const {c,observer}=await setup('incident_repeated_check')
  await c.query(sql)
  await assert.rejects(observer.query(finalCheck),e=>e.code==='42P01')
  assert.equal(await hash(observer),correctedHash)
  const current=await inspect(observer);unchangedKnowledge(current)
  assert.equal(decision(current).status,'TARGET_SATISFIED_RECEIPT_UNVERIFIED')
  console.log('PASS C: repeated final check after successful COMMIT gives the same error without undoing target conditions.')
 }
 // D: Scratch relations are backend-local even before their owning transaction
 // commits. Autocommit CREATE ... ON COMMIT DROP drops immediately.
 {
  const {c,observer}=await setup('incident_session_scope')
  await c.query('BEGIN;CREATE TEMP TABLE phase1_scope_probe(n integer) ON COMMIT DROP;INSERT INTO phase1_scope_probe VALUES(1)')
  assert.equal((await c.query('SELECT count(*)::int AS n FROM pg_temp.phase1_scope_probe')).rows[0].n,1)
  await assert.rejects(observer.query('SELECT * FROM pg_temp.phase1_scope_probe'),e=>e.code==='42P01')
  await c.query('ROLLBACK')
  await c.query('CREATE TEMP TABLE phase1_autocommit_probe(n integer) ON COMMIT DROP')
  await assert.rejects(c.query('SELECT * FROM pg_temp.phase1_autocommit_probe'),e=>e.code==='42P01')
  console.log('PASS D: session changes and autocommit independently reproduce loss of temporary-table visibility.')
 }
}finally{
 await Promise.allSettled(clients.map(c=>c.query('ROLLBACK')))
 await Promise.allSettled(clients.map(c=>c.end()))
 await server.stop().catch(()=>{})
 // Retain disposable cluster for inspection; no existing/live database used.
}
