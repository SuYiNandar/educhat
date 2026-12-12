import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { acceptanceEnv, approvedUrl } from './helpers/acceptance-config.mjs'
import { loadHistoricalKnowledgeModule as loadKnowledgeModule, historicalKnowledgePath } from './helpers/knowledge-loader.mjs'
import { eligibilitySource, loadEligibility } from './helpers/knowledge-eligibility-loader.mjs'
const mode = process.argv[2]
if (!['development', 'evaluation', 'compatibility'].includes(mode)) throw Error('MODE')
const path = mode === 'development' ? 'tests/fixtures/knowledge/remediation-development.json' : `tests/fixtures/knowledge/final-${mode}.json`
const digest = text => createHash('sha256').update(text).digest('hex')
const sources = Object.fromEntries(['engine', 'normalize', 'repository', 'types'].map(n => [n, digest(readFileSync(historicalKnowledgePath(n)))]))
sources.eligibility = digest(eligibilitySource())
const raw = readFileSync(path), fixtureSha256 = digest(raw)
const policy = mode === 'development' ? null : JSON.parse(readFileSync('tests/fixtures/knowledge/final-policy.json'))
if (policy && (Object.keys(sources).some(n => sources[n] !== policy.sourceSha256[n]) || fixtureSha256 !== policy.fixtureSha256[mode])) throw Error('FROZEN_SOURCE_OR_FIXTURE_MISMATCH')
const env = acceptanceEnv()
if (env.ACCEPTANCE_PROJECT_URL !== approvedUrl) throw Error('TARGET')
const client = createClient(approvedUrl, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
const { retrieveWithEligibility } = loadEligibility(), { retrieve } = loadKnowledgeModule('engine')
const report = { mode, startedAt: new Date().toISOString(), sources, fixtureSha256, queries: [], policy }
const candidates = r => r.status === 'matched' ? [r.candidate, ...r.alternatives] : r.status === 'ambiguous' ? r.candidates : []
const rate = (a, fn) => ({ numerator: a.filter(fn).length, denominator: a.length, value: a.length ? a.filter(fn).length / a.length : null })
try {
  const login = await client.auth.signInWithPassword({ email: env.ACCEPTANCE_STUDENT_A_EMAIL, password: env.ACCEPTANCE_STUDENT_A_PASSWORD })
  if (login.error || login.data.user.id !== env.ACCEPTANCE_STUDENT_A_ID) throw Error('AUTH_UNAVAILABLE')
  const loaded = await loadKnowledgeModule('repository').loadKnowledge(client)
  if (loaded.status !== 'ready') throw Error('REPOSITORY_UNAVAILABLE')
  for (const q of JSON.parse(raw)) {
    const options = { requestedLanguage: q.language }, begin = performance.now()
    const r = retrieveWithEligibility(loaded.dataset, q.query, options)
    const ms = performance.now() - begin
    const baseline = retrieve(loaded.dataset, q.query, options)
    const reverse = retrieveWithEligibility({ entries: [...loaded.dataset.entries].reverse(), keywords: [...loaded.dataset.keywords].reverse() }, q.query, options)
    report.queries.push({ ...q, rankingStatus: r.ranking.status, rankedIds: candidates(r.ranking).map(c => c.entryId), decisionStatus: r.decision.status, decisionIds: candidates(r.decision).map(c => c.entryId), reason: r.reason, rankingUnchanged: JSON.stringify(r.ranking) === JSON.stringify(baseline), deterministic: JSON.stringify(r) === JSON.stringify(reverse), latencyMs: ms })
  }
  const positive = report.queries.filter(q => q.expectedStatus === 'matched'), negative = report.queries.filter(q => q.expectedStatus === 'no_match'), ambiguous = report.queries.filter(q => q.expectedStatus === 'ambiguous')
  const metric = kind => {
    const ids = q => q[kind === 'ranking' ? 'rankedIds' : 'decisionIds'], status = q => q[kind === 'ranking' ? 'rankingStatus' : 'decisionStatus']
    const top = q => q.expectedIds.includes(ids(q)[0]), decided = q => top(q) && status(q) === 'matched'
    return { rankedTop1: rate(positive, top), decisiveTop1: rate(positive, decided), top3: rate(positive, q => ids(q).slice(0, 3).some(i => q.expectedIds.includes(i))), mrr: { denominator: positive.length, value: positive.reduce((sum, q) => { const at = ids(q).findIndex(i => q.expectedIds.includes(i)); return sum + (at < 0 ? 0 : 1 / (at + 1)) }, 0) / positive.length }, unsupported: rate(negative, q => status(q) === 'no_match'), falsePositive: rate(negative, q => status(q) !== 'no_match'), ambiguity: rate(ambiguous, q => status(q) === 'ambiguous' && q.expectedIds.every(i => ids(q).includes(i))), collision: rate(ambiguous.filter(q => q.group === 'collision'), q => status(q) === 'ambiguous' && q.expectedIds.every(i => ids(q).includes(i))), languages: Object.fromEntries(['en', 'th', 'mm', 'mixed'].map(l => [l, rate(positive.filter(q => l === 'mixed' ? q.group === 'mixed' : q.language === l && q.group !== 'mixed'), decided)])) }
  }
  report.rankingMetrics = metric('ranking'); report.decisionMetrics = metric('decision')
  report.rankingUnchanged = rate(report.queries, q => q.rankingUnchanged)
  report.determinism = rate(report.queries, q => q.deterministic)
  report.failures = report.queries.filter(q => q.decisionStatus !== q.expectedStatus || q.expectedStatus === 'matched' && !q.expectedIds.includes(q.decisionIds[0]) || q.expectedStatus === 'ambiguous' && !q.expectedIds.every(i => q.decisionIds.includes(i)))
  const times = report.queries.map(q => q.latencyMs).sort((a, b) => a - b)
  report.latency = { p50: times[Math.floor(times.length * .5)], p95: times[Math.floor(times.length * .95)], max: times.at(-1) }
  if (policy) {
    const m = report.decisionMetrics, t = policy.thresholds
    report.gates = { top1: m.decisiveTop1.value >= t.top1, top3: m.top3.value >= t.top3, unsupported: m.unsupported.value >= t.unsupported, ambiguity: m.ambiguity.denominator ? m.ambiguity.value >= t.ambiguity : null, collision: m.collision.denominator ? m.collision.value >= t.collision : null, languages: Object.values(m.languages).every(x => x.denominator && x.value >= t.perLanguage), determinism: report.determinism.value === t.determinism, originalRankingUnchanged: report.rankingUnchanged.value === 1, original18Ambiguities: mode === 'compatibility' ? m.ambiguity.numerator === 18 && m.ambiguity.denominator === 18 : null }
    report.pass = Object.values(report.gates).every(x => x === true || x === null)
    if (!report.pass) process.exitCode = 1
  }
} catch { report.blocked = 'AUTH_REPOSITORY_OR_EVALUATION_ERROR'; process.exitCode = 1 }
finally {
  await client.auth.signOut({ scope: 'local' })
  report.finishedAt = new Date().toISOString()
  writeFileSync(`/private/tmp/kb2-final-${mode}.json`, JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify({ mode, ranking: report.rankingMetrics, decisions: report.decisionMetrics, gates: report.gates, failures: report.failures?.length, blocked: report.blocked }))
}
