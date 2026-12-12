// Read metadata through the existing least-privilege user roles; no private ledger enumeration.
import { readFileSync, writeFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { acceptanceEnv, approvedUrl } from './helpers/acceptance-config.mjs'
const e = acceptanceEnv()
if (e.ACCEPTANCE_PROJECT_URL !== approvedUrl) throw Error('TARGET')
const read = name => JSON.parse(readFileSync('docs/' + name + '.json'))
const a = read('STAGE10_API_RESULTS').fixtures
const t = read('STAGE10_TEACHER_BROWSER').fixtures
const h = read('STAGE4_API_RESULTS').fixtures
const started = read('STAGE10_START_BASELINE').createdAt
const ids = rows => [...new Set(rows.filter(Boolean))]
const subjects = ids([a.subject, t.subject])
const sessions = ids([a.sessionA, a.sessionB, read('STAGE10_AI_RESUME_BROWSER').sessionId, read('STAGE10_STUDENT_RESULTS').createdSession, read('STAGE10_LIVE_LANGUAGES').sessionId, read('STAGE6_AI_RESUME_BROWSER').sessionId])
const conversations = ids([a.conversation, h.conversation, read('STAGE5_API_RESULTS').fixtures.conversation, read('STAGE10_HANDOFF_BROWSER').conversationId])
const clients = {}
const report = { startedAt: started, readOnly: true, tables: {}, retained: true, method: 'Known fixture IDs, authenticated normal-role SELECTs only. No message content, new application writes or broad user-directory scans.', privateLedgers: 'Quota/replay usage effects are retained and tested. Restricted ledger metadata is not enumerated or broadened for inventory.' }
try {
  for (const actor of ['STUDENT_A', 'STUDENT_B', 'TEACHER_A']) {
    const client = createClient(approvedUrl, e.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
    const result = await client.auth.signInWithPassword({ email: e[`ACCEPTANCE_${actor}_EMAIL`], password: e[`ACCEPTANCE_${actor}_PASSWORD`] })
    if (result.error || result.data.user.id !== e[`ACCEPTANCE_${actor}_ID`]) throw Error('FIXTURE_IDENTITY')
    clients[actor] = client
  }
  const specs = [
    ['subjects', 'id,teacher_id,created_at', 'id', subjects, false, ['TEACHER_A']],
    ['subject_info', 'id,subject_id,category,created_at', 'subject_id', subjects, false, ['TEACHER_A']],
    ['ai_chat_sessions', 'id,subject_id,student_id,created_at', 'id', sessions, false, ['STUDENT_A', 'STUDENT_B']],
    ['ai_messages', 'id,session_id,role,created_at', 'session_id', sessions, true, ['STUDENT_A', 'STUDENT_B']],
    ['conversations', 'id,subject_id,student_id,teacher_id,created_at', 'id', conversations, false, ['STUDENT_A', 'STUDENT_B']],
    ['direct_messages', 'id,conversation_id,sender_id,created_at', 'conversation_id', conversations, true, ['STUDENT_A', 'STUDENT_B']]
  ]
  for (const [table, projection, field, values, since, actors] of specs) {
    const rows = new Map(), errors = []
    for (const actor of actors) {
      let query = clients[actor].from(table).select(projection).in(field, values)
      if (since) query = query.gte('created_at', started)
      const result = await query
      if (result.error) errors.push({ actor, reason: 'METADATA_READ_UNAVAILABLE' })
      else for (const row of result.data) rows.set(row.id, { ...row, createdDuringCheckpoint: row.created_at >= started })
    }
    report.tables[table] = { status: errors.length ? 'UNVERIFIED' : 'PASS', errors, records: [...rows.values()] }
  }
} catch (error) {
  report.blocker = error.message
} finally {
  for (const client of Object.values(clients)) await client.auth.signOut({ scope: 'local' })
  report.scopeLimit = 'Denied writes and intercepted fixtures create no permitted application rows. Reused live suites may retain STAGE6 labels on newly created messages. Existing normal-role ownership restrictions remain authoritative.'
  writeFileSync('docs/STAGE10_FIXTURE_INVENTORY.json', JSON.stringify(report, null, 2) + '\n')
  console.log('FIXTURE_METADATA_READS:', Object.values(report.tables).filter(x => x.status === 'PASS').length, 'of', Object.keys(report.tables).length)
}
