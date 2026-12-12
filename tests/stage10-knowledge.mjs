// Three read-only live SELECTs; original SQL hash serialization runs locally.
import {acceptanceEnv,adminClient,approvedUrl} from './helpers/acceptance-config.mjs'
import {PGlite} from '@electric-sql/pglite'
import {writeFileSync} from 'node:fs'
const env=acceptanceEnv();if(env.ACCEPTANCE_PROJECT_URL!==approvedUrl)throw Error('PROJECT_MISMATCH')
const admin=adminClient(env),db=new PGlite(),report={checkedAt:new Date().toISOString(),tables:{}}
try{
 for(const [table,count,key,expected] of [['categories',8,'category_id','703e6715e1a16797c4e697e318824921'],['knowledge_entries',40,'entry_id','c9b475c59a09792a2d817252682aa781'],['keywords',303,'keyword_id','6afe565a9ea425b195280bde28b4a308']]){
  const r=await admin.from(table).select('*').order(key).range(0,999);if(r.error)throw Error('READ_FAILED')
  const hash=(await db.query("SELECT md5(string_agg(value::text,'|' ORDER BY (value->>$2)::int)) AS hash FROM jsonb_array_elements($1::jsonb)",[JSON.stringify(r.data),key])).rows[0].hash
  report.tables[table]={count:r.data.length,originalMd5:hash,expectedCount:count,expectedMd5:expected,pass:r.data.length===count&&hash===expected}
 }
 report.pass=Object.values(report.tables).every(x=>x.pass);report.total=Object.values(report.tables).reduce((n,x)=>n+x.count,0)
 writeFileSync(process.env.STAGE10_KNOWLEDGE_PHASE==='before'?'docs/STAGE10_KNOWLEDGE_BEFORE.json':'docs/STAGE10_KNOWLEDGE_AFTER.json',JSON.stringify(report,null,2)+'\n');console.log(`KNOWLEDGE: ${report.pass?'PASS':'FAIL'} (${report.total}/351)`);if(!report.pass)process.exitCode=1
}catch{console.log('KNOWLEDGE: BLOCKED');process.exitCode=1}finally{await db.close()}
