import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
const read=f=>readFileSync(f,'utf8')
test('read-only recovery distinguishes old state from satisfied target without a preservation receipt',async()=>{
 const db=new PGlite()
 try{
  await db.exec(read('tests/fixtures/bootstrap.sql'))
  for(const f of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql'])await db.exec(read('supabase/migrations/'+f))
  await db.exec(read('tests/fixtures/004_phase1_security_original.sql'))
  const inspect=async()=>{
   await db.exec('BEGIN READ ONLY')
   try{return (await db.exec(read('docs/phase1-005-recovery-inspection.sql'))).flatMap(r=>r.rows??[])}finally{await db.exec('COMMIT')}
  }
  const old=await inspect()
  assert.equal(old.find(r=>r.section==='99_RECOVERY_DECISION').status,'NEEDS_REVIEW')
  // Match the reported evidence: corrected claim alone is insufficient proof.
  const reference=JSON.parse(read('tests/fixtures/phase1-schema-reference.json'))
  await db.exec(reference.corrected.functions.find(f=>f.proname==='claim_ai_request').definition)
  const mixed=await inspect()
  assert.equal(mixed[0].fail_closed_check,'YES');assert.equal(mixed[0].request_lock_check,'YES');assert.equal(mixed[0].safe_conflict_check,'YES')
  assert.equal(mixed.find(r=>r.section==='99_RECOVERY_DECISION').status,'NEEDS_REVIEW')
  assert.ok(mixed.some(r=>r.section==='18_EXACT_FUNCTIONS'&&r.object==='finish_ai_request'&&r.status==='FAIL'))
  await db.exec(read('supabase/migrations/005_phase1_security_patch.sql'))
  const target=await inspect()
  const decision=target.find(r=>r.section==='99_RECOVERY_DECISION')
  assert.equal(decision.status,'TARGET_SATISFIED_RECEIPT_UNVERIFIED')
  assert.equal(decision.details.original_preservation_receipt_verified,false)
  assert.equal(decision.details.migration_005_success_recorded,false)
  assert.equal(target.find(r=>r.section==='28_INCIDENT_CONTEXT').details.this_backend_preservation_relation,null)
  assert.equal(target.filter(r=>r.section==='29_KNOWLEDGE_SEQUENCE'&&r.status==='PASS').length,3)
  assert.equal(target.filter(r=>r.section==='30_PREEXISTING_DATA_COMPARISON'&&r.status==='PASS').length,12)
  await db.exec('BEGIN;CREATE TEMP TABLE phase1_005_preservation(n integer) ON COMMIT DROP')
  const uncertain=(await db.exec(read('docs/phase1-005-recovery-inspection.sql'))).flatMap(r=>r.rows??[])
  assert.equal(uncertain.find(r=>r.section==='99_RECOVERY_DECISION').status,'OBSERVATION_TRANSACTION_NEEDS_REVIEW')
  await db.exec('ROLLBACK')
  // A safely advanced test sequence is a review item, never an instruction to reset.
  await db.exec("SELECT setval('public.categories_category_id_seq',100,true)")
  const advanced=await inspect()
  assert.equal(advanced.find(r=>r.section==='99_RECOVERY_DECISION').status,'TARGET_MATCHES_WITH_DATA_REVIEW')
  assert.equal(advanced.find(r=>r.section==='29_KNOWLEDGE_SEQUENCE'&&r.object==='categories').details.last_value,100)
 }finally{await db.close()}
})
