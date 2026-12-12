import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
function pure(path){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Set,Map});return exports}
const titles=pure('src/lib/student/titles.ts'),drafts=pure('src/lib/student/drafts.ts')
test('greeting-aware titles recognize English Thai Myanmar but retain real questions',()=>{
 for(const text of ['Hello!','HI 👋','สวัสดีครับ','สวัสดีค่ะ','မင်္ဂလာပါ။'])assert.equal(titles.isGreeting(text),true,text)
 for(const text of ['Hi, when is the exam?','สวัสดี สอบวันไหน','မင်္ဂလာပါ စာမေးပွဲက ဘယ်နေ့လဲ'])assert.equal(titles.isGreeting(text),false,text)
})
test('display titles preserve custom stored titles and derive only from actual substantive user messages',()=>{
 const messages=[{role:'user',content:'hi'},{role:'assistant',content:'Fabricated assistant title'},{role:'user',content:'When does the browser lab open?'}]
 assert.equal(titles.conversationTitle('Revision notes','Physics',messages),'Revision notes')
 assert.equal(titles.conversationTitle('hi','Physics',messages),'When does the browser lab open?')
 assert.equal(titles.conversationTitle('New Chat','Physics',messages.slice(0,2)),'Physics · New conversation')
 assert.equal(titles.conversationTitle('မင်္ဂလာပါ','မြန်မာစာ',[]),'မြန်မာစာ · New conversation')
 assert.equal(Array.from(titles.conversationTitle('hello','x',[{role:'user',content:'😀'.repeat(60)}])).length,50)
})
test('drafts and unresolved replay IDs are owner/session isolated, bounded and cleared only on acknowledgment',()=>{
 drafts.saveDraft('a','session','A private draft');drafts.saveDraft('b','session','B private draft');assert.equal(drafts.readDraft('a','session'),'A private draft');assert.equal(drafts.readDraft('b','session'),'B private draft');assert.equal(drafts.readDraft('a','other'),'')
 const request={id:'stable-request',message:'A private draft',sessionId:'session'};drafts.rememberPending('a','session',request);assert.equal(drafts.readPending('a','session').id,'stable-request');assert.equal(drafts.readPending('b','session'),null)
 drafts.saveDraft('a','session','');drafts.rememberPending('a','session',null);assert.equal(drafts.readDraft('a','session'),'');assert.equal(drafts.readPending('a','session'),null)
 for(let i=0;i<51;i++)drafts.saveDraft('a',String(i),'x');assert.equal(drafts.readDraft('a','0'),'');assert.equal(drafts.readDraft('a','50'),'x')
})

test('actual Markdown renderer rejects unsafe URLs, HTML and remote embeds while retaining supported formatting',async()=>{
 const {createRequire}=await import('node:module'),require=createRequire(import.meta.url),exports={};const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');vm.runInNewContext(ts.transpileModule(readFileSync('src/components/chat/AiMarkdown.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require,URL});
 for(const bad of ['javascript:alert(1)','JaVaScRiPt:alert(1)','data:text/html,test','//evil.example','/admin','#anchor','https://user:secret@example.com'])assert.equal(exports.safeChatUrl(bad),'')
 assert.equal(exports.safeChatUrl('https://example.com/guide'),'https://example.com/guide')
 const content='# Heading\n\n**Bold** and *italic*\n\n- Item\n\n> Quote\n\n`code`\n\n```js\n<script>alert(1)</script>\n```\n\n| A | B |\n|---|---|\n| x | y |\n\n[good](https://example.com) [bad](javascript:alert%281%29)\n\n<img src="x" onerror="alert(1)">\n<script>alert(1)</script>\n![image](https://tracker.example/x)';const output=renderToStaticMarkup(React.createElement(exports.default,{content}));for(const tag of ['h3','strong','em','ul','blockquote','code','pre','table'])assert.ok(output.includes('<'+tag),tag);assert.ok(!/<(?:img|script|iframe|object)\b/.test(output));assert.ok(!output.includes('href="javascript:'));assert.ok(output.includes('noopener noreferrer'));assert.ok(output.includes('&lt;script&gt;'))
})

test('page and bounded sidebar/history title windows stay consistent after many greeting turns',()=>{
 const messages=[...Array.from({length:12},()=>({role:'user',content:'hi'})),{role:'user',content:'Later question'}];assert.equal(titles.conversationTitle('hi','Physics',messages),'Physics · New conversation');assert.equal(titles.conversationTitle('hi','Physics',messages.slice(0,12)),titles.conversationTitle('hi','Physics',messages))
})
