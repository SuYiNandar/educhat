import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
function compile(path,require,extra={}){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require,...extra});return exports}
test('chat emits metadata invalidation only after acknowledged persisted message IDs, including replay',async()=>{
 for(const [ok,body,expected] of [[true,{userMessage:{id:'u'},assistantMessage:{id:'a'}},1],[false,{error:'Unavailable'},0],[true,{userMessage:{id:'u'}},0]]){
  let index=0,events=0;const updates=[];const states=[[],{id:'subject',name:'Subject',teacher_id:'teacher'},'Study plan',false,false,false,''];const Composer=()=>null
  const hook={useEffect(){},useRef:()=>({current:null}),useState:()=>{const i=index++;return [states[i],value=>updates.push([i,value])]} }
  const component=compile('src/app/(dashboard)/student/chat/[sessionId]/page.tsx',name=>{
   if(name==='react')return hook
   if(name==='react/jsx-runtime')return {jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}
   if(name==='next/navigation')return {useParams:()=>({sessionId:'owned-session'}),useRouter:()=>({})}
   if(name==='@/hooks/useUser')return {useUser:()=>({profile:{id:'owner'}})}
   if(name==='@/lib/student/titles')return {conversationTitle:()=> 'Subject conversation'}
   if(name==='@/lib/student/drafts')return {saveDraft(){},readDraft:()=>'',rememberPending(){},readPending:()=>null}
   if(name==='@/lib/messages')return {mergeMessages:()=>[]}
   if(name==='@/components/chat/ChatComposer')return {default:Composer}
   return {default:()=>null,cn:()=>'',createClient:()=>({})}
  },{crypto:{randomUUID:()=> 'request-id'},fetch:async()=>{assert.ok(updates.some(([i,v])=>i===2&&v===''),'composer clears before network completion');return {ok,json:async()=>body}},Event,window:{dispatchEvent:e=>{assert.equal(e.type,'educhat:history-changed');events++}}}).default
  function find(node){if(!node)return;if(Array.isArray(node))return node.map(find).find(Boolean);if(node.type===Composer)return node;return find(node.props?.children)}
  const composer=find(component());assert.ok(composer);await composer.props.onSubmit({preventDefault(){}});assert.equal(events,expected);if(!expected)assert.ok(updates.some(([i,v])=>i===2&&v==='Study plan'),'failed draft restored')
 }
})
test('mounted history refreshes on invalidation and unregisters on cleanup',()=>{
 const effects=[],target=new EventTarget();let revisions=0
 compile('src/hooks/useStudentHistory.ts',name=>name==='react'?{useEffect:fn=>effects.push(fn),useRef:()=>({current:null}),useState:()=>[null,()=>revisions++]}:{createClient:()=>({}),loadHistory:async()=>({rows:[],next:null})},{window:target}).useStudentHistory('owner')
 // Last effect is the event subscription; avoid triggering unrelated async reads.
 const cleanup=effects.at(-1)();target.dispatchEvent(new Event('educhat:history-changed'));assert.equal(revisions,1);cleanup();target.dispatchEvent(new Event('educhat:history-changed'));assert.equal(revisions,1)
})
