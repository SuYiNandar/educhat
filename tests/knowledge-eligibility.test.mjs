import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadKnowledgeModule, plain } from './helpers/knowledge-loader.mjs'
import { loadEligibility } from './helpers/knowledge-eligibility-loader.mjs'
const { retrieve } = loadKnowledgeModule('engine'), { retrieveWithEligibility } = loadEligibility()
const entry = id => ({ entryId: id, title: 'library', categoryId: 1, categoryName: 'fixture', answers: { en: 'Fixture library information.', th: 'คำตอบทดสอบ', mm: 'စမ်းသပ်စာ' }, relatedOffice: null })
const data = { entries: [entry(1)], keywords: [{ keywordId: 1, entryId: 1, text: 'library', language: 'en' }] }
test('Eligibility candidate preserves the complete original ranking even when declining an answer', () => {
  for (const query of ['library', 'library tomorrow', 'library insurance', 'library price']) {
    const result = retrieveWithEligibility(data, query)
    assert.deepEqual(plain(result.ranking), plain(retrieve(data, query)))
  }
  const result = retrieveWithEligibility(data, 'library price')
  assert.equal(result.ranking.status, 'matched')
  assert.equal(result.decision.status, 'no_match')
})
test('Eligibility never removes or reorders clarification candidates', () => {
  const d = { entries: [entry(2), entry(1)], keywords: [{ keywordId: 2, entryId: 2, text: 'library', language: 'en' }, ...data.keywords] }
  const result = retrieveWithEligibility(d, 'library')
  assert.equal(result.decision.status, 'ambiguous')
  assert.equal(result.decision, result.ranking)
  assert.deepEqual(plain(result.decision), plain(retrieve(d, 'library')))
})
test('Undated evidence cannot authorize a specific calendar answer', () => {
  for (const q of ['library tomorrow', 'library วันนี้', 'library ဒီနေ့', 'library 2027']) {
    const r = retrieveWithEligibility(data, q)
    assert.equal(r.decision.status, 'no_match')
    assert.equal(r.reason, 'undated_specific_time')
  }
})
test('Eligibility distinguishes sufficient source evidence from requests for unsupported attributes', () => {
  assert.equal(retrieveWithEligibility(data, 'library').decision.status, 'matched')
  assert.equal(retrieveWithEligibility(data, 'library insurance').reason, 'unsupported_attribute')
  const paid = structuredClone(data); paid.entries[0].answers.en = 'Fixture membership price: 20 baht.'
  assert.equal(retrieveWithEligibility(paid, 'library price').decision.status, 'matched')
})
test('Eligibility leaves invalid input and no-result outcomes unchanged without mutating the dataset', () => {
  const before = JSON.stringify(data)
  for (const q of ['', null, 'x'.repeat(4001), 'unrelated']) {
    const r = retrieveWithEligibility(data, q)
    assert.deepEqual(plain(r.decision), plain(r.ranking))
  }
  assert.equal(JSON.stringify(data), before)
})
