import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import vm from 'node:vm'
import ts from 'typescript'

const require = createRequire(import.meta.url)
export const historicalKnowledgePath = name => resolve('tests/fixtures/knowledge', `deferred-${name}.txt`)

function loader(sourcePath) {
  const cache = new Map()
  function load(name) {
    const file = sourcePath(name)
    if (cache.has(file)) return cache.get(file)
    const exports = {}
    cache.set(file, exports)
    const code = ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText
    vm.runInNewContext(code, {
      exports, Intl,
      require: name => name === 'server-only' ? {} : name.startsWith('./') ? load(name.slice(2)) : require(name),
    })
    return exports
  }
  return load
}

// Active repository regression tests use current code. Deferred ranking tests
// and frozen evaluations use the preserved sources, never application imports.
export const loadKnowledgeModule = loader(name => ['engine', 'normalize'].includes(name)
  ? historicalKnowledgePath(name) : resolve('src/lib/knowledge', `${name}.ts`))
export const loadHistoricalKnowledgeModule = loader(historicalKnowledgePath)
export const plain = value => JSON.parse(JSON.stringify(value))
