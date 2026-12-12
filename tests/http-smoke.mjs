// Run against a freshly built local production server; performs no authenticated writes.
import assert from 'node:assert/strict'
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3101'
for (const path of ['/', '/login', '/register', '/student', '/teacher', '/student/messages', '/teacher/subjects']) {
  const response = await fetch(new URL(path, base), { redirect: 'manual', headers: { cookie: 'user_role=teacher' }, signal: AbortSignal.timeout(10000) })
  assert.equal(response.status, ['/', '/login', '/register'].includes(path) ? 200 : 307, path)
  if (response.status === 307) assert.equal(new URL(response.headers.get('location'), base).pathname, '/login')
  console.log(`${path}: ${response.status}`)
}
for (const [path, method] of [['/api/chat', 'POST'], ['/api/chat-sessions', 'POST'], ['/api/chat-sessions/00000000-0000-4000-8000-000000000001', 'DELETE']]) {
  const response = await fetch(new URL(path, base), { method, redirect: 'manual', headers: { cookie: 'user_role=teacher', 'content-type': 'application/json' }, body: method === 'POST' ? '{}' : undefined, signal: AbortSignal.timeout(10000) })
  assert.equal(response.status, 401, path)
  assert.equal((await response.json()).code, 'UNAUTHORIZED')
  console.log(`${method} ${path}: 401 JSON`)
}
