// Isolated rejected candidate; never imported by application code.
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { loadKnowledgeModule } from './knowledge-loader.mjs'
export function loadRemediationCandidate() {
  const exports = {}
  const source = readFileSync('tests/fixtures/knowledge/rejected-remediation-engine.txt', 'utf8')
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, Intl, require: name => {
      if (name === 'server-only') return {}
      if (name === './normalize') return loadKnowledgeModule('normalize')
      throw Error('Unexpected candidate import')
    },
  })
  return exports
}
