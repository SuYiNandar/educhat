// Local Node harness. Never import into application/browser code. No fixture writes.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { parseEnv } from 'node:util'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'

const env = { ...process.env }
for (const file of ['.env.acceptance.local', '.env.local', '.env']) {
  if (existsSync(file)) for (const [name, value] of Object.entries(parseEnv(readFileSync(file, 'utf8')))) env[name] ??= value
}
const results = []
function record(check, status) { results.push({ check, status }); console.log(`${check}: ${status}`) }
const secret = env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim()
record('SERVER_KEY_CONFIGURATION', !secret ? 'BLOCKED_MISSING' : env.SUPABASE_SECRET_KEY?.trim() ? 'SECRET_KEY_SELECTED' : 'LEGACY_KEY_SELECTED')
record('SECRET_KEY_FORMAT', !env.SUPABASE_SECRET_KEY?.trim() ? 'NOT_CONFIGURED' : env.SUPABASE_SECRET_KEY.trim().startsWith('sb_secret_') ? 'PASS' : 'FAIL')
const sensitive = Object.entries(env).filter(([name, value]) => value && /SUPABASE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY|GEMINI_API_KEY\d*|ACCEPTANCE_.*PASSWORD/.test(name)).map(([, value]) => value)
let exposed = Object.entries(env).some(([name, value]) => name.startsWith('NEXT_PUBLIC_') && (/(SECRET|SERVICE_ROLE|GEMINI|PASSWORD)/.test(name) || sensitive.includes(value) || value.startsWith('sb_secret_')))
const publicKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
try { exposed ||= JSON.parse(Buffer.from(publicKey.split('.')[1], 'base64url').toString()).role === 'service_role' } catch { /* publishable keys are not JWTs */ }
record('PUBLIC_ENV_BOUNDARY', exposed ? 'FAIL' : 'PASS')
function files(dir) { return existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]) : [] }
const bundleFiles = files('.next/static').filter(file => /\.(js|map)$/.test(file))
record('EXISTING_BROWSER_BUNDLE_SECRETS', !bundleFiles.length ? 'BLOCKED_NO_BUILD' : bundleFiles.some(file => {
  const body = readFileSync(file, 'utf8')
  return sensitive.some(value => body.includes(value)) || /sb_secret_[a-zA-Z0-9_-]{16,}/.test(body)
}) ? 'FAIL' : 'PASS')
const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
record('TRACKED_ENV_FILES', tracked.some(file => /(^|\/)\.env($|\.)/.test(file)) ? 'FAIL' : 'PASS')
record('TRACKED_FILE_SECRETS', tracked.some(file => existsSync(file) && sensitive.some(value => readFileSync(file).includes(Buffer.from(value)))) ? 'FAIL' : 'PASS')
const ignored = execFileSync('git', ['check-ignore', '.env.local'], { encoding: 'utf8' }).trim() === '.env.local'
record('LOCAL_ENV_IGNORED', ignored ? 'PASS' : 'FAIL')
const approved = env.ACCEPTANCE_STAGING_CONFIRMED === 'true' && env.ACCEPTANCE_PROJECT_URL === env.NEXT_PUBLIC_SUPABASE_URL && !!env.ACCEPTANCE_BASE_URL
record('APPROVED_ACCEPTANCE_TARGET', approved ? 'PASS' : 'BLOCKED_TARGET_NOT_CONFIRMED')
const labels = ['STUDENT_A', 'STUDENT_B', 'TEACHER_A', 'TEACHER_B']
for (const label of labels) record(`${label}_CONFIGURATION`, env[`ACCEPTANCE_${label}_EMAIL`] && env[`ACCEPTANCE_${label}_PASSWORD`] ? 'PRESENT' : 'BLOCKED_MISSING')

if (process.argv.includes('--authenticate') && approved && !results.some(r => r.status === 'FAIL')) {
  // Auth/refresh/logout only, read-only profile projection; no account creation or role promotion.
  for (const label of labels) {
    if (!env[`ACCEPTANCE_${label}_EMAIL`] || !env[`ACCEPTANCE_${label}_PASSWORD`]) continue
    const jar = new Map()
    const client = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, publicKey, { cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: cookies => cookies.forEach(({ name, value }) => value ? jar.set(name, value) : jar.delete(name)),
    }, global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20000) }) } })
    try {
      const login = await client.auth.signInWithPassword({ email: env[`ACCEPTANCE_${label}_EMAIL`], password: env[`ACCEPTANCE_${label}_PASSWORD`] })
      if (login.error || !login.data.user) { record(`${label}_LOGIN`, 'FAIL'); continue }
      record(`${label}_LOGIN`, 'PASS')
      try {
        const profile = await client.from('profiles').select('id,full_name,role').eq('id', login.data.user.id).single()
        const role = label.startsWith('STUDENT') ? 'student' : 'teacher'
        record(`${label}_TRUSTED_ROLE`, !profile.error && profile.data?.role === role ? 'PASS' : 'FAIL')
        const refreshed = await client.auth.refreshSession()
        record(`${label}_REFRESH`, !refreshed.error && !!refreshed.data.session ? 'PASS' : 'FAIL')
        for (const [path, expected] of [[`/${role}`, 200], [`/${role === 'student' ? 'teacher' : 'student'}`, 307]]) {
          const response = await fetch(new URL(path, env.ACCEPTANCE_BASE_URL), { headers: { Cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') }, redirect: 'manual', signal: AbortSignal.timeout(20000) })
          record(`${label}_APP_${path.slice(1).toUpperCase()}`, response.status === expected ? 'PASS' : 'FAIL')
        }
      } finally {
        const logout = await client.auth.signOut({ scope: 'local' })
        record(`${label}_LOGOUT`, logout.error ? 'FAIL' : 'PASS')
        const user = await client.auth.getUser()
        record(`${label}_SESSION_CLEARED`, !user.data.user ? 'PASS' : 'FAIL')
      }
    } catch { record(`${label}_AUTH_TRANSPORT`, 'FAIL') }
  }
}
if (process.argv.includes('--verify-server-key') && approved && secret && !results.some(r => r.status === 'FAIL')) {
  try {
    const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, secret, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20000) }) } })
    const { error } = await client.from('ai_chat_requests').select('request_id').limit(1)
    record('SERVER_KEY_LIVE_READ', error ? 'FAIL' : 'PASS')
  } catch { record('SERVER_KEY_LIVE_READ', 'FAIL') }
}
record('PHASE1B_FULL_ACCEPTANCE', 'NOT_EVALUATED_USE_PHASE1B_LIVE_HARNESS')
process.exitCode = results.some(r => r.status === 'FAIL') ? 1 : results.some(r => r.status.startsWith('BLOCKED')) ? 2 : 0
