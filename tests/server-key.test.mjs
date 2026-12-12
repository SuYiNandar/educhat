import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { createClient } from '@supabase/supabase-js'

function admin(env, createClient) {
  const source = readFileSync('src/lib/supabase/admin.ts', 'utf8')
  assert.match(source, /^import 'server-only'/)
  const exports = {}
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  vm.runInNewContext(code, { exports, process: { env }, require(name) {
    if (name === 'server-only') return {}
    if (name === '@supabase/supabase-js') return { createClient }
    if (name === '@/lib/api/validation') return { ApiError: class extends Error {
      constructor(status, code, message) { super(message); this.status = status; this.code = code }
    } }
    throw new Error('Unexpected dependency')
  } })
  return exports.createAdminClient
}

test('server client prefers secret key, falls back to legacy, disables session storage and fails closed', () => {
  for (const [env, expected] of [
    [{ SUPABASE_SECRET_KEY: 'sb_secret_synthetic', SUPABASE_SERVICE_ROLE_KEY: 'legacy-synthetic' }, 'sb_secret_synthetic'],
    [{ SUPABASE_SERVICE_ROLE_KEY: 'legacy-synthetic' }, 'legacy-synthetic'],
    [{ SUPABASE_SECRET_KEY: ' ', SUPABASE_SERVICE_ROLE_KEY: 'legacy-synthetic' }, 'legacy-synthetic'],
  ]) {
    admin(env, (_url, key, options) => {
      assert.equal(key, expected)
      assert.equal(options.auth.persistSession, false)
      assert.equal(options.auth.autoRefreshToken, false)
      assert.equal(options.auth.detectSessionInUrl, false)
    })()
  }
  assert.throws(admin({}, () => assert.fail('No network client without a key')), e => e.status === 503 && e.code === 'CHAT_UNAVAILABLE')
})

test('installed SDK sends secret and legacy keys through database and RPC transports without network', async () => {
  for (const key of ['sb_secret_synthetic_not_a_real_key', 'legacy-synthetic-not-a-real-key']) {
    const seen = []
    const client = admin({ NEXT_PUBLIC_SUPABASE_URL: 'https://acceptance.invalid', SUPABASE_SECRET_KEY: key }, (url, selected, options) => createClient(url, selected, {
      ...options, global: { fetch: async (url, init) => {
        const headers = new Headers(init.headers)
        assert.equal(headers.get('apikey'), key)
        seen.push(new URL(url).pathname)
        return Response.json([])
      } },
    }))()
    assert.equal((await client.from('ai_chat_requests').select('request_id').limit(1)).error, null)
    assert.equal((await client.rpc('finish_ai_request', {})).error, null)
    assert.deepEqual(seen, ['/rest/v1/ai_chat_requests', '/rest/v1/rpc/finish_ai_request'])
  }
})
