import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { authOrigin } from '@/lib/auth/redirects'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  let origin: string
  try { origin = authOrigin(request.url) }
  catch { return new NextResponse('Authentication is not configured. Please contact support.', { status: 503, headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } }) }
  const redirect = (path: string) => {
    const response = NextResponse.redirect(new URL(path, origin))
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('Referrer-Policy', 'no-referrer')
    return response
  }
  const invalid = () => redirect('/auth/error')
  const code = searchParams.get('code'), tokenHash = searchParams.get('token_hash'), type = searchParams.get('type')
  if (searchParams.has('error') || (!!code === !!tokenHash) || (code || tokenHash || '').length > 2048) return invalid()
  if (tokenHash && !['email', 'signup', 'recovery'].includes(type || '')) return invalid()
  try {
    const supabase = await createClient()
    const result = tokenHash
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as 'email' | 'signup' | 'recovery' })
      : await supabase.auth.exchangeCodeForSession(code!)
    if (!result.error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Only this fixed recovery destination is accepted; arbitrary `next` is ignored.
        if (type === 'recovery' || (code && searchParams.get('next') === '/update-password')) return redirect('/update-password')
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile?.role === 'student' || profile?.role === 'teacher') return redirect(`/${profile.role}`)
        return invalid()
      }
    }
  } catch { /* Never include tokens or provider diagnostics in URLs or logs. */ }
  return invalid()
}
