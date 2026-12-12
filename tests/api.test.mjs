import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
function load(file, mocks = {}) {
 const code = ts.transpileModule(readFileSync(file,'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
 const exports = {}
 vm.runInNewContext(code,{exports,require: name => { if (name in mocks) return mocks[name]; throw Error(`Unexpected dependency ${name}`) },Buffer,Request,Response,crypto,console,process,setTimeout: fn => { fn(); return 0 }})
 return exports
}
const validation = load('src/lib/api/validation.ts')
const NextResponse = { json: (body,init) => Response.json(body,init) }
const errors = load('src/lib/api/errors.ts',{'next/server':{NextResponse},'./validation':validation})
const uuid = '00000000-0000-4000-8000-000000000001'
const body = {sessionId:uuid,requestId:uuid,message:' hello '}
test('chat validates UUIDs, message size, JSON and actual streamed body size', async()=>{
 assert.equal(validation.validateChat(body).message,'hello')
 for(const invalid of [{...body,sessionId:'x'},{...body,requestId:null},{...body,message:' '},{...body,message:'a'.repeat(4001)}]) assert.throws(()=>validation.validateChat(invalid))
 const req = data=>new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:data})
 await assert.rejects(validation.readBody(req('{')),e=>e.status===400)
 await assert.rejects(validation.readBody(req(' '.repeat(32769))),e=>e.status===413)
 await assert.rejects(validation.readBody(req('[]')),e=>e.status===400)
})
test('recent history is restored chronologically without mutating input',()=>{
 const newest=[{role:'assistant',content:'latest'},{role:'user',content:'recent'}]
 assert.deepEqual(JSON.parse(JSON.stringify(validation.chronologicalHistory(newest))),[{role:'user',content:'recent'},{role:'model',content:'latest'}])
 assert.equal(newest[0].content,'latest')
})
const messages = load('src/lib/messages.ts')
test('HTTP and realtime duplicates reconcile by persisted ID',()=>{
 const row={id:uuid,created_at:'2026-12-02',content:'hello'}
 assert.equal(messages.mergeMessages([row],[row],[{...row,is_read:true}]).length,1)
 assert.equal(messages.mergeMessages([row],[{...row,is_read:true}])[0].is_read,true)
})
function chat(identity, options={}) {
 let saved=false
 const query = { select(){return this},eq(){return this},order(){return this},limit(){return Promise.resolve({data:[],error:options.historyError})},single(){return Promise.resolve({data:{id:uuid,subject_id:uuid,name:'Course'},error:null})} }
 const supabase={from:()=>query,rpc:async()=>({data:{state:options.state??'claimed',response:{content:'stored'}},error:null})}
 const admin={from:()=>({update:()=>({eq(){return this},then(resolve){resolve({error:null})}})}),rpc:async()=>{saved=true;return {data:options.saveError?null:{content:'answer'},error:options.saveError?{}:null}}}
 const route=load('src/app/api/chat/route.ts',{
 'next/server':{NextResponse},'@/lib/auth/authorization':{getIdentity:async()=>({...identity,supabase})},
 '@/lib/supabase/admin':{createAdminClient:()=>admin},'@/lib/gemini':{generateAIResponse:async()=>{if(options.generateError)throw Error('PRIVATE PROVIDER DIAGNOSTIC');return {text:'answer',needsTeacher:false}}},
 '@/lib/api/validation':validation,'@/lib/api/errors':errors,
 })
 return {post:()=>route.POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})),saved:()=>saved}
}
test('unauthorized and teacher API calls fail before writes',async()=>{
 for(const [identity,status] of [[{user:null,role:null},401],[{user:{id:uuid},role:'teacher'},403]]) {
 const route=chat(identity); assert.equal((await route.post()).status,status);assert.equal(route.saved(),false)
 }
})
test('persistence and history failures never report success or leak diagnostics',async()=>{
 for(const options of [{saveError:true},{historyError:{message:'SECRET SQL'}}]) {
 const res=await chat({user:{id:uuid},role:'student'},options).post()
 assert.equal(res.status,503);assert.ok(!(await res.text()).includes('SECRET'))
 }
})
test('completed request replays without another completion write; quota returns 429',async()=>{
 const route=chat({user:{id:uuid},role:'student'},{state:'complete'})
 assert.equal((await route.post()).status,200);assert.equal(route.saved(),false)
 assert.equal((await chat({user:{id:uuid},role:'student'},{state:'limited'}).post()).status,429)
})
test('provider failures return sanitized availability errors without reporting persistence success',async()=>{
 const route=chat({user:{id:uuid},role:'student'},{generateError:true})
 const response=await route.post()
 assert.equal(response.status,503)
 const body=await response.json()
 assert.equal(body.code,'AI_UNAVAILABLE')
 assert.ok(!JSON.stringify(body).includes('PRIVATE'))
 assert.equal(route.saved(),false)
})

test('session creation and deletion APIs reject anonymous and wrong-role callers',async()=>{
 for(const [identity,status] of [[{user:null,role:null},401],[{user:{id:uuid},role:'teacher'},403]]) {
  const mocks={'next/server':{NextResponse},'@/lib/auth/authorization':{getIdentity:async()=>identity},'@/lib/api/validation':validation,'@/lib/api/errors':errors}
  const create=load('src/app/api/chat-sessions/route.ts',mocks)
  const remove=load('src/app/api/chat-sessions/[sessionId]/route.ts',mocks)
  assert.equal((await create.POST(new Request('http://localhost/api/chat-sessions',{method:'POST'}))).status,status)
  assert.equal((await remove.DELETE(new Request('http://localhost/api/chat-sessions/x',{method:'DELETE'}),{params:Promise.resolve({sessionId:uuid})})).status,status)
 }
})

test('Gemini rejects empty output, cleans fallback tags and bounds retries',async()=>{
 const run = (generateContent) => load('src/lib/gemini.ts',{
  '@google/genai':{GoogleGenAI:class { constructor(options){assert.ok(options.httpOptions.timeout<=14000);assert.equal(options.httpOptions.retryOptions,undefined);this.models={generateContent}} }},
  '@/lib/geminiKeys':{shuffledGeminiKeys:()=>['test-only-key'],isGeminiRateLimitError:e=>e.status===429},
 }).generateAIResponse('teacher data',[],'question')
 await assert.rejects(run(async()=>({text:'   '})))
 const fallback=await run(async()=>({text:'  [NO_DATA]\n Please contact your teacher.  '}))
 assert.equal(fallback.needsTeacher,true);assert.equal(fallback.text,'Please contact your teacher.')
 let attempts=0
 await assert.rejects(run(async()=>{attempts++;throw {status:429}}))
 assert.equal(attempts,3)
})

test('Gemini preserves 404 model fallback and stops on a successful configured fallback',async()=>{
 const previousModel=process.env.GEMINI_MODEL,previousFallbacks=process.env.GEMINI_MODEL_FALLBACKS
 process.env.GEMINI_MODEL='synthetic-unavailable'
 process.env.GEMINI_MODEL_FALLBACKS='synthetic-available'
 try {
  const tried=[]
  const run=load('src/lib/gemini.ts',{
   '@google/genai':{GoogleGenAI:class {constructor(options){assert.equal(options.httpOptions.retryOptions,undefined);this.models={generateContent:async({model})=>{tried.push(model);if(model==='synthetic-unavailable')throw {status:404};return {text:'Fallback works'}}}}}},
   '@/lib/geminiKeys':{shuffledGeminiKeys:()=>['synthetic-test-key'],isGeminiRateLimitError:()=>false},
  }).generateAIResponse
  assert.equal((await run('Reference',[],'Question')).text,'Fallback works')
  assert.deepEqual(tried,['synthetic-unavailable','synthetic-available'])
 } finally {
  if(previousModel===undefined)delete process.env.GEMINI_MODEL;else process.env.GEMINI_MODEL=previousModel
  if(previousFallbacks===undefined)delete process.env.GEMINI_MODEL_FALLBACKS;else process.env.GEMINI_MODEL_FALLBACKS=previousFallbacks
 }
})
