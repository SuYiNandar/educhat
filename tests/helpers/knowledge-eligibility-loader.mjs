import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { loadKnowledgeModule } from './knowledge-loader.mjs'
export function eligibilitySource() {
  return readFileSync('tests/fixtures/knowledge/rejected-final-eligibility.txt', 'utf8')
}
export function loadEligibility() {
  const exports = {}
  vm.runInNewContext(ts.transpileModule(eligibilitySource(), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, Intl, require: name => {
      if (name === 'server-only') return {}
      if (name === './engine' || name === './normalize') return loadKnowledgeModule(name.slice(2))
      throw Error('Unexpected eligibility import')
    },
  })
  return exports
}
