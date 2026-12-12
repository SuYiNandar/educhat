import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import ts from 'typescript'
import {readFileSync} from 'node:fs'
const titleExports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/student/titles.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:titleExports,Set});
const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/student/data.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Date,Promise,Number,Error,require:name=>{if(name==='@/lib/student/titles')return titleExports;throw Error('UNEXPECTED_IMPORT')}})
function client(resolve){return {from(table){const ops=[];const query={};for(const method of ['select','order','eq','limit','or','retry'])query[method]=(...args)=>(ops.push([method,...args]),query);query.then=(ok,bad)=>Promise.resolve().then(()=>resolve(table,ops)).then(ok,bad);return query}}}
const owner='student-a',session=i=>({id:`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,student_id:owner,subject_id:'subject-a',title:`Saved ${i}`,updated_at:'2026-12-04T10:00:00.123456+00:00',created_at:'2026-12-04T10:00:00Z'})
test('subject search supports teacher/description and English, Thai, Myanmar without changing stored text',()=>{
 const rows=[{name:'Physics',description:'Lab work',teacher:{full_name:'Aye Chan'}},{name:'ภาษาไทย',description:null},{name:'မြန်မာစာ',description:'Academic support'}]
 for(const [q,name] of [['PHYSICS','Physics'],['aye','Physics'],['lab','Physics'],['ภาษา','ภาษาไทย'],['မြန်မာ','မြန်မာစာ']])assert.equal(exports.filterSubjects(rows,q)[0].name,name)
 assert.equal(exports.filterSubjects(rows,'   ').length,3);assert.equal(rows[1].name,'ภาษาไทย')
})
test('failed or absent subject data never becomes a successful empty collection',async()=>{
 for(const result of [{data:[],error:{code:'FAILED'}},{data:null,error:null}])await assert.rejects(exports.loadSubjects(client(()=>result)),/SUBJECTS_UNAVAILABLE/)
 assert.equal((await exports.loadSubjects(client(()=>({data:[],error:null})))).length,0)
})
test('history bounds page/previews and concurrency, preserves order, and excludes sentinel preview',async()=>{
 let inFlight=0,max=0,previews=0;const calls=[]
 const db=client(async(table,ops)=>{calls.push([table,ops]);if(table==='ai_chat_sessions')return {data:Array.from({length:21},(_,i)=>session(i)),error:null};previews++;inFlight++;max=Math.max(max,inFlight);await new Promise(r=>setTimeout(r,2));inFlight--;return {data:[],error:null}})
 const page=await exports.loadHistory(db,owner);assert.equal(page.rows.length,20);assert.equal(previews,20);assert.equal(max,4);assert.equal(page.next.id,session(19).id);assert.equal(page.rows[0].id,session(0).id);assert.equal(page.rows[19].id,session(19).id)
 assert.ok(calls[0][1].some(x=>x[0]==='eq'&&x[1]==='student_id'&&x[2]===owner));assert.ok(calls[0][1].some(x=>x[0]==='limit'&&x[1]===21))
 for(const [,ops] of calls.slice(1)){assert.ok(ops.some(x=>x[0]==='limit'&&x[1]===1));assert.ok(ops.some(x=>x[0]==='order'&&x[1]==='id'));assert.ok(ops.some(x=>x[0]==='retry'&&x[1]===false))}
})
test('preview errors stay distinct from a genuinely empty conversation',async()=>{
 const bad=await exports.loadPreview(client(()=>({data:null,error:{code:'FAILED'}})),'owned-session');assert.equal(bad.previewState,'error')
 const empty=await exports.loadPreview(client(()=>({data:[],error:null})),'owned-session');assert.equal(empty.previewState,'ready');assert.equal(empty.last_message,null)
 const message={id:'message',role:'assistant',content:'Saved answer ภาษาไทย မြန်မာစာ',created_at:'2026-12-04T00:00:00Z'}
 const saved=await exports.loadPreview(client(()=>({data:[message],error:null})),'owned-session');assert.equal(saved.last_message.content,message.content)
})
test('history fails closed on query failures and unexpected cross-account rows',async()=>{
 await assert.rejects(exports.loadHistory(client(()=>({data:null,error:{code:'FAILED'}})),owner),/HISTORY_UNAVAILABLE/)
 let previewCalled=false;await assert.rejects(exports.loadHistory(client(table=>{if(table==='ai_messages')previewCalled=true;return {data:[{...session(0),student_id:'other-student'}],error:null}}),owner),/HISTORY_UNAVAILABLE/);assert.equal(previewCalled,false)
})
test('history cursors retain PostgreSQL microseconds and use stable ID tie-breaking',async()=>{
 let filter;const cursor={id:session(10).id,updated_at:session(10).updated_at}
 await exports.loadHistory(client((table,ops)=>{filter=ops.find(x=>x[0]==='or')?.[1];return {data:[],error:null}}),owner,cursor)
 assert.equal(filter,`updated_at.lt.${cursor.updated_at},and(updated_at.eq.${cursor.updated_at},id.lt.${cursor.id})`)
 await assert.rejects(exports.loadHistory(client(()=>({data:[],error:null})),owner,{id:'malicious,filter',updated_at:cursor.updated_at}),/HISTORY_UNAVAILABLE/)
})
test('limited workers reject invalid budgets instead of silently discarding work',async()=>{await assert.rejects(exports.mapLimited([1],0,async x=>x),/INVALID_CONCURRENCY/)})
test('greeting title reads are authorized by session, bounded and restricted to user messages; custom titles incur no extra read',async()=>{
 const calls=[];const db=client((table,ops)=>{calls.push([table,ops]);return {data:[{content:'မင်္ဂလာပါ'},{content:'What is the acceptance code?'}],error:null}})
 assert.equal(await exports.loadDisplayTitle(db,{id:'owned-session',title:'မင်္ဂလာပါ',subject:{name:'Academic support'}}),'What is the acceptance code?');assert.equal(calls.length,1)
 const ops=calls[0][1];assert.ok(ops.some(x=>x[0]==='eq'&&x[1]==='session_id'&&x[2]==='owned-session'));assert.ok(ops.some(x=>x[0]==='eq'&&x[1]==='role'&&x[2]==='user'));assert.ok(ops.some(x=>x[0]==='limit'&&x[1]===12));assert.ok(ops.some(x=>x[0]==='retry'&&x[1]===false))
 assert.equal(await exports.loadDisplayTitle(db,{id:'owned-session',title:'Custom revision notes',subject:{name:'Academic support'}}),'Custom revision notes');assert.equal(calls.length,1)
})
