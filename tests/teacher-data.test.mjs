import{test}from'node:test'
import assert from'node:assert/strict'
import vm from'node:vm'
import ts from'typescript'
import{readFileSync}from'node:fs'
const api={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/teacher/data.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:api,Promise,Number,Error})
function client(resolve){return{from(table){const ops=[],q={};for(const method of['select','eq','order','range','single'])q[method]=(...args)=>(ops.push([method,...args]),q);q.then=(ok,bad)=>Promise.resolve(resolve(table,ops)).then(ok,bad);return q}}}
const row=i=>({id:String(i),teacher_id:'teacher-a',name:'Subject '+i,description:null,subject_info:[{count:2}]})
test('teacher collection counts use all owned pages, stable ordering and explicit owner filter',async()=>{
 const calls=[];const rows=await api.loadTeacherSubjects(client((table,ops)=>{calls.push(ops);assert.equal(table,'subjects');assert.ok(ops.some(x=>x[0]==='eq'&&x[1]==='teacher_id'&&x[2]==='teacher-a'));assert.ok(ops.some(x=>x[0]==='order'&&x[1]==='id'));const start=ops.find(x=>x[0]==='range')[1];return{data:start===0?Array.from({length:500},(_,i)=>row(i)):[row(500)],error:null}}),'teacher-a');assert.equal(rows.length,501);assert.equal(rows.reduce((s,r)=>s+r.info_count,0),1002);assert.equal(calls.length,2)
})
test('missing counts, wrong ownership and failed reads never become zero or empty success',async()=>{
 for(const result of[{data:null,error:null},{data:[],error:{message:'failed'}},{data:[{...row(1),teacher_id:'other'}],error:null},{data:[{...row(1),subject_info:[]}],error:null}])await assert.rejects(api.loadTeacherSubjects(client(()=>result),'teacher-a'),/SUBJECTS_UNAVAILABLE/)
 assert.equal((await api.loadTeacherSubjects(client(()=>({data:[],error:null})),'teacher-a')).length,0)
})
test('subject information is scoped and completely paged before client category filtering',async()=>{
 let pages=0;const r=await api.loadTeacherSubject(client((table,ops)=>{if(table==='subjects')return{data:{...row(1),id:'subject'},error:null};assert.ok(ops.some(x=>x[0]==='eq'&&x[1]==='subject_id'&&x[2]==='subject'));pages++;return{data:pages===1?Array.from({length:500},(_,i)=>({id:String(i),subject_id:'subject',category:'exam'})):[{id:'last',subject_id:'subject',category:'general'}],error:null}}),'subject');assert.equal(r.info.length,501);assert.equal(r.info.filter(i=>i.category==='general').length,1)
})
test('failed or foreign-subject information cannot masquerade as an empty subject',async()=>{
 for(const bad of[{data:null,error:null},{data:[],error:{message:'offline'}},{data:[{subject_id:'foreign'}],error:null}])await assert.rejects(api.loadTeacherSubject(client(table=>table==='subjects'?{data:{id:'subject'},error:null}:bad),'subject'),/INFORMATION_UNAVAILABLE/)
})
test('multilingual search and whitespace validation preserve real content and existing category vocabulary',()=>{
 const rows=[{name:'English',description:'Lab'},{name:'ภาษาไทย',description:null},{name:'မြန်မာစာ',description:null}];for(const q of['LAB','ภาษา','မြန်မာ'])assert.equal(api.filterTeacherSubjects(rows,q).length,1);assert.equal(api.informationErrors(' \n','\t').title,'Enter a title.');assert.equal(api.informationErrors('စာ','ไทย').content,'');assert.equal(api.categories.map(c=>c.value).join(','),'exam,room,schedule,announcement,general')
})
