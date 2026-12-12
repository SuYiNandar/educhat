// Normal launches only; an owned temporary workspace profile tests the alternative path mapping.
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
const { firefox } = await import(pathToFileURL('/private/tmp/educhat-browser-verification/node_modules/playwright/index.mjs'))
const r = { attempts: [], status: 'UNVERIFIED', securityBypass: false }
let b, c
try {
  try { b = await firefox.launch({ headless: true }); r.attempts.push({ mode: 'default', launched: true }); r.engineVersion = b.version(); const p = await b.newPage(); await p.goto('http://localhost:3000/login'); r.available = true }
  catch (err) { r.attempts.push({ mode: 'default', launched: false, diagnostic: err.message.slice(0, 6000) }) }
  await b?.close()
  const profile = mkdtempSync(join(process.cwd(), '.stage91-firefox-'))
  writeFileSync(join(profile, '.gitignore'), '*\n', { mode: 0o600 })
  try {
    c = await firefox.launchPersistentContext(profile, { headless: true })
    r.attempts.push({ mode: 'owned-workspace-profile', launched: true })
    r.engineVersion = c.browser()?.version(); const p = await c.newPage(); await p.goto('http://localhost:3000/login'); r.available = true
  } catch (err) { r.attempts.push({ mode: 'owned-workspace-profile', launched: false, diagnostic: err.message.slice(0, 6000) }) }
  finally { await c?.close(); rmSync(profile, { recursive: true }); r.ownedTemporaryProfileRemoved = true }
} finally {
  r.status = r.available ? 'AVAILABLE_WORKFLOWS_REQUIRED' : 'UNVERIFIED'
  r.workflows = ['Landing/authentication','Student dashboard','AI create/reopen','Teacher management','Direct messaging','Themes','Back/Forward','Responsive layouts'].map(name=>({ name, status: 'UNVERIFIED', reason: r.available ? 'Await representative workflow execution' : 'Both normal browser launches failed before authentication' }))
  r.buildId = readFileSync('.next/BUILD_ID','utf8').trim()
  writeFileSync('docs/STAGE91_FIREFOX.json', JSON.stringify(r,null,2)+'\n')
  console.log('FIREFOX:',r.status)
}
