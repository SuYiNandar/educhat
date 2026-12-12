import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: { secure: process.env.SITE_URL?.toLowerCase().startsWith('https://') === true },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })
  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname
  const api = path.startsWith('/api/')
  const protectedPage = path.startsWith('/student') || path.startsWith('/teacher')
  let role: string | null = null
  if (user) {
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    role = data?.role ?? null
  }
  let result: NextResponse | null = null
  if ((api || protectedPage) && !user) {
    result = api ? NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 }) : NextResponse.redirect(new URL('/login', request.url))
  } else if ((api || protectedPage) && role !== 'student' && role !== 'teacher') {
    result = new NextResponse(api ? JSON.stringify({ error: 'Account access unavailable', code: 'FORBIDDEN' }) : 'Account access unavailable. Contact support.', { status: 403, headers: { 'Content-Type': api ? 'application/json' : 'text/plain' } })
  } else if (user && ((path.startsWith('/teacher') && role !== 'teacher') || (path.startsWith('/student') && role !== 'student') || ['/', '/login', '/register'].includes(path))) {
    if (role === 'teacher' || role === 'student') result = NextResponse.redirect(new URL(`/${role}`, request.url))
  }
  if (result) {
    response.cookies.getAll().forEach(cookie => result!.cookies.set(cookie))
    return result
  }
  return response
}
export const config = { matcher: ['/', '/login', '/register', '/student/:path*', '/teacher/:path*', '/api/:path*'] }
