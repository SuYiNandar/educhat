import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync,readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):/\.tsx?$/.test(e.name)?[join(dir,e.name)]:[])
test('every profile SELECT uses allowed columns, including embedded relationships',()=>{
 const allowed=new Set(['id','full_name','role','avatar_url','created_at','updated_at'])
 let direct=0,nested=0
 const check=(selection,file)=>{for(const column of selection.split(',').map(s=>s.trim())) assert.ok(allowed.has(column),`${file}: forbidden profile projection ${column}`)}
 for(const file of files('src')) {
  const source=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true)
  const visit=node=>{
   if(ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text==='select' && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
    const selection=node.arguments[0].text
    let expression=node.expression.expression
    let table
    while(expression) {
     if(ts.isCallExpression(expression) && ts.isPropertyAccessExpression(expression.expression)) {
      if(expression.expression.name.text==='from' && expression.arguments[0] && ts.isStringLiteralLike(expression.arguments[0])) table=expression.arguments[0].text
      expression=expression.expression.expression
     } else break
    }
    if(table==='profiles'){direct++;check(selection,file)}
    for(const match of selection.matchAll(/profiles(?:![\w]+)?\(([^)]*)\)/g)){nested++;check(match[1],file)}
   }
   if(ts.isVariableDeclaration(node)&&node.initializer&&ts.isStringLiteralLike(node.initializer)){for(const match of node.initializer.text.matchAll(/profiles(?:![\w]+)?\(([^)]*)\)/g)){nested++;check(match[1],file)}}
   ts.forEachChild(node,visit)
  }
  visit(source)
 }
 assert.ok(direct>=4);assert.ok(nested>=3) // Shared messaging projection replaces four duplicated nested selections.
})
