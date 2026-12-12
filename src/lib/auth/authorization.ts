import { createClient } from '@/lib/supabase/server'

export async function getIdentity() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return { supabase, user: null, role: null }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const role = profile?.role === 'student' || profile?.role === 'teacher' ? profile.role as 'student' | 'teacher' : null
  return { supabase, user, role }
}
