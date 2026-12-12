import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseLivePreflight} from './helpers/live-preflight.mjs'
const text=readFileSync('docs/live-patch-preflight-result.txt','utf8')
const rows=parseLivePreflight(text)
const sql=readFileSync('supabase/migrations/005_phase1_security_patch.sql','utf8')
const ref=JSON.parse(sql.split('$reference$')[1])
test('complete live export satisfies every represented exact-match manifest guard',()=>{
 assert.equal(text.trimEnd().split('\n').length,432)
 assert.equal(rows.length,430)
 const by=section=>rows.filter(r=>r.section===section)
 assert.equal(by('03_FUNCTIONS').length,6)
 for(const {object,details:d} of by('03_FUNCTIONS'))assert.ok(ref.functions.some(f=>f.proname===object.split('(')[0]&&f.args===d.args&&f.result===d.result&&f.definition_hash===d.definition_hash),object)
 const columns=by('02_COLUMNS').map(({object,details:d})=>({table_name:object.split('.')[0],attname:object.split('.')[1],type:d.type,attnotnull:d.not_null,attidentity:d.identity,attgenerated:d.generated,default_expr:d.default}))
 const sort=xs=>[...xs].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))
 assert.deepEqual(sort(columns),sort(ref.columns))
 const matched=(section,expected,convert)=>{for(const row of by(section))assert.ok(expected.some(x=>JSON.stringify(x)===JSON.stringify(convert(row))),row.object)}
 matched('08_CONSTRAINTS',ref.constraints,({object,details:d})=>({table_name:object.split('.')[0],conname:object.split('.')[1],contype:d.type,definition:d.definition}))
 for(const expected of ref.constraints)assert.ok(by('08_CONSTRAINTS').some(r=>r.object===`${expected.table_name}.${expected.conname}`),expected.conname)
 matched('07_POLICIES',ref.policies,({details:d})=>Object.fromEntries(['tablename','policyname','permissive','roles','cmd','qual','with_check'].map(k=>[k,d[k]])))
 matched('09_INDEXES',ref.indexes,({object,details:d})=>({tablename:object.split('.')[0],indexname:object.split('.')[1],indexdef:d.definition}))
 assert.equal(by('09_INDEXES').length,ref.indexes.length)
 matched('10_TRIGGERS',ref.triggers,({object,details:d})=>({relname:object.split('.').at(-2),tgname:object.split('.').at(-1),definition:d.definition}))
 assert.equal(by('10_TRIGGERS').length,ref.triggers.length)
 for(const {details:d} of by('01_TABLES'))assert.deepEqual(d,{rls:true,kind:'r',owner:'postgres',force_rls:false})
 for(const {details:d} of by('08_CONSTRAINTS'))assert.equal(d.validated,true)
 for(const {details:d} of by('09_INDEXES')){assert.equal(d.valid,true);assert.equal(d.ready,true);assert.equal(d.owner,'postgres')}
 for(const {details:d} of by('10_TRIGGERS')){assert.ok(['O','A'].includes(d.enabled));assert.equal(d.function_owner,'postgres')}
 assert.equal(by('11_HISTORY')[0].details.exists,false)
 for(const {details:d} of by('14_INTEGRITY'))assert.ok(Object.values(d).every(v=>v===0))
})
