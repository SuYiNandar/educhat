import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const exports={}
vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/ui/shell.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports})
test('shell preferences accept only known non-sensitive appearance values',()=>{
 for(const value of [undefined,'','unknown','<script>','dark;other=value'])assert.equal(exports.shellPreferences(value,'anything').theme,'system')
 for(const value of ['light','dark'])assert.equal(exports.shellPreferences(value,'collapsed').theme,value)
 assert.equal(exports.shellPreferences('system','collapsed').collapsed,true)
 assert.equal(exports.shellPreferences('system','expanded').collapsed,false)
})
test('navigation matches exact overview and bounded descendants, including subject-based AI threads',()=>{
 assert.equal(exports.navigationActive('/student/chat/owned-id','/student/ai-chats'),true)
 assert.equal(exports.navigationActive('/teacher/subjects/owned-id','/teacher/subjects'),true)
 assert.equal(exports.navigationActive('/teacher/subjects-elsewhere','/teacher/subjects'),false)
 assert.equal(exports.navigationActive('/student/messages','/student'),false)
 assert.equal(exports.navigationActive('/teacher','/teacher'),true)
})
test('context headers use only existing role-specific routes and keep conversation context',()=>{
 const subject=exports.shellContext('/teacher/subjects/owned-id','teacher')
 assert.equal(subject.parent.href,'/teacher/subjects')
 assert.equal(subject.conversation,false)
 const ai=exports.shellContext('/student/chat/owned-id','student')
 assert.equal(ai.parent.href,'/student/ai-chats')
 assert.equal(ai.conversation,true)
 const dm=exports.shellContext('/teacher/messages/owned-id','teacher')
 assert.equal(dm.parent.href,'/teacher/messages')
 assert.equal(dm.conversation,true)
})
