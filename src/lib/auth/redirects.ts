/** A configured canonical origin prevents Host/forwarded-header redirect poisoning. */
export function authOrigin(requestUrl: string): string {
  const configured = process.env.SITE_URL
  if (!configured && process.env.NODE_ENV === 'production') throw Error('Site URL is not configured')
  const url = new URL(configured || requestUrl)
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) || url.username || url.password || (configured && (url.pathname !== '/' || url.search || url.hash))) throw Error('Invalid site URL')
  return url.origin
}
