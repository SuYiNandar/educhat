// Browser diagnostics must not alter retained application records.
import { approvedUrl } from './acceptance-config.mjs'
export async function protectRetainedRecords(page) {
  const stats = { readAcknowledgmentsIntercepted: 0, otherMutationsBlocked: 0 }
  await page.route(approvedUrl + '/rest/v1/**', route => {
    const req = route.request(), path = new URL(req.url()).pathname
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method())) return route.continue()
    if (req.method() === 'PATCH' && path === '/rest/v1/direct_messages') {
      stats.readAcknowledgmentsIntercepted++
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    }
    stats.otherMutationsBlocked++
    return route.fulfill({ status: 403, contentType: 'application/json', body: '{"message":"Read-only diagnostic"}' })
  })
  await page.route('http://localhost:3000/api/chat-sessions/**', route => route.request().method() === 'DELETE' ? route.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"Read-only diagnostic"}' }) : route.continue())
  return stats
}
