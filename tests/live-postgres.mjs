// Reconstruct the supplied live export in a NEW local PostgreSQL 17 cluster only.
// No DATABASE_URL, remote endpoint or live credential is accepted.
import assert from 'node:assert/strict'
import {mkdtemp,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'
import {parseLivePreflight} from './helpers/live-preflight.mjs'
import {restoreLivePreflight} from './helpers/restore-live-preflight.mjs'
const root=process.env.PHASE1_PG_TEST_ROOT
if(!root)throw Error('Set PHASE1_PG_TEST_ROOT to the temporary embedded-postgres/pg install')
const {default:EmbeddedPostgres}=await import(pathToFileURL(join(resolve(root),'node_modules/embedded-postgres/dist/index.js')))
const {default:pg}=await import(pathToFileURL(join(resolve(root),'node_modules/pg/lib/index.js')))
const dir=await mkdtemp(join(tmpdir(),'phase1-live-export-')),password=randomUUID(),port=55440
const server=new EmbeddedPostgres({databaseDir:join(dir,'db'),user:'cluster_admin',password,port,persistent:true,autoRehydrateSymlinks:true,postgresFlags:['-h','127.0.0.1'],onLog:()=>{},onError:()=>{}})
const client=new pg.Client({host:'127.0.0.1',port,user:'cluster_admin',password,database:'postgres'})
try{
 await server.initialise();await server.start();await client.connect()
 assert.equal(Math.floor(Number((await client.query('SHOW server_version_num')).rows[0].server_version_num)/10000),17)
 await client.query('CREATE ROLE postgres SUPERUSER BYPASSRLS; ALTER DATABASE postgres OWNER TO postgres; SET ROLE postgres')
 await client.query(await readFile('tests/fixtures/bootstrap.sql','utf8'))
 for(const name of ['001_initial_schema.sql','002_ai_chat_sessions_student_delete.sql','003_knowledge_base.sql'])await client.query(await readFile('supabase/migrations/'+name,'utf8'))
 await client.query(await readFile('tests/fixtures/004_phase1_security_original.sql','utf8'))
 const rows=parseLivePreflight(await readFile('docs/live-patch-preflight-result.txt','utf8'))
 await restoreLivePreflight(client,rows)
 // Match the supplied managed postgres flags: not superuser, BYPASSRLS owner.
 await client.query('ALTER ROLE postgres NOSUPERUSER BYPASSRLS')
 const flags=(await client.query("SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user")).rows[0]
 assert.deepEqual(flags,{rolsuper:false,rolbypassrls:true})
 // Check the reconstructed ACLs/definitions really match the supplied export.
 const pre=await client.query(await readFile('docs/phase1-patch-preflight.sql','utf8'))
 const inspected=pre.flatMap(r=>r.rows??[])
 for(const section of ['01_TABLES','02_COLUMNS','03_FUNCTIONS','04_TABLE_ACL','05_COLUMN_ACL','06_FUNCTION_ACL','07_POLICIES','08_CONSTRAINTS','09_INDEXES','10_TRIGGERS','11_HISTORY','12_DATA_BASELINE']){
  const actual=inspected.filter(r=>r.section===section)
  const expected=rows.filter(r=>r.section===section)
  assert.equal(actual.length,expected.length,section)
  for(const e of expected)assert.ok(actual.some(a=>a.object===e.object&&JSON.stringify(sortKeys(a.details))===JSON.stringify(sortKeys(e.details))),`${section}: ${e.object}`)
 }
 await client.query(await readFile('supabase/migrations/005_phase1_security_patch.sql','utf8'))
 const post=await client.query(await readFile('docs/phase1-patch-postflight.sql','utf8'))
 const checked=post.flatMap(r=>r.rows??[])
 for(const row of checked){
  assert.ok(!['FAIL','BLOCK'].includes(row.status),`${row.section}: ${row.object}`)
  assert.equal(row.fail_closed_check,'YES');assert.equal(row.request_lock_check,'YES');assert.equal(row.safe_conflict_check,'YES')
 }
 const before=inspected.filter(r=>r.section==='12_DATA_BASELINE')
 for(const row of checked.filter(r=>r.section==='12_DATA_BASELINE'))assert.deepEqual(row.details,before.find(b=>b.object===row.object).details,row.object)
 console.log('PASS: all exported catalogs/grants reconstructed exactly; PostgreSQL 17 non-superuser postgres owner applies 005; all exact/effective postconditions pass; all twelve data fingerprints unchanged.')
}finally{
 await client.query('ROLLBACK').catch(()=>{})
 await client.end().catch(()=>{})
 await server.stop().catch(()=>{})
}
function sortKeys(value){
 if(Array.isArray(value))return value.map(sortKeys)
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,sortKeys(value[k])]))
 return value
}
