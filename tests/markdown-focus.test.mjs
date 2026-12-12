import{test}from'node:test'
import assert from'node:assert/strict'
import{readFileSync}from'node:fs'
import{createRequire}from'node:module'
import vm from'node:vm'
import ts from'typescript'
const require=createRequire(import.meta.url),markdown=await import('react-markdown'),gfm=await import('remark-gfm'),exports={}
vm.runInNewContext(ts.transpileModule(readFileSync('src/components/chat/AiMarkdown.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,URL,require:n=>n==='react-markdown'?{...markdown,__esModule:true}:n==='remark-gfm'?{...gfm,__esModule:true}:require(n)})
test('Markdown rerenders preserve focusable table and code component identity',()=>{const first=exports.default({content:'| First |\n|---|\n| A |'}).props.children,second=exports.default({content:'| Updated |\n|---|\n| B |'}).props.children;for(const name of['table','pre','code','th','td','p'])assert.equal(first.props.components[name],second.props.components[name],name+' would remount on a parent state update');assert.equal(first.props.skipHtml,true);assert.equal(second.props.urlTransform,exports.safeChatUrl)})
