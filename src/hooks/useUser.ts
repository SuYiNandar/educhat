'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
export function useUser() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const supabase = createClient()
    let active = true
    let revision = 0
    let needsRetry = false
    async function refresh() {
      const current = ++revision
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        if (error || !user) { if (active && current === revision) { needsRetry = !!error && (!error.status || error.status >= 500); setProfile(null) } return }
        const { data, error: profileError } = await supabase.from('profiles').select('id,full_name,role,avatar_url,created_at,updated_at').eq('id', user.id).single()
        if (active && current === revision) { needsRetry = !!profileError; setProfile(!profileError && data ? { ...data, email: user.email ?? '' } as Profile : null) }
      } catch { if (active && current === revision) { needsRetry = true; setProfile(null) } }
      finally { if (active && current === revision) setLoading(false) }
    }
    void refresh()
    // Run outside the Auth callback lock before making further Supabase requests.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { setTimeout(() => { if (active) void refresh() }, 0) })
    // Recover trusted identity after transient offline/getUser failures; never retain
    // a stale profile or manufacture a session to hide an authentication failure.
    const resume = () => { if (active && document.visibilityState === 'visible') void refresh() }
    window.addEventListener('online', resume)
    window.addEventListener('focus', resume)
    const timer = window.setInterval(() => { if (needsRetry) resume() }, 15000)
    return () => { active = false; subscription.unsubscribe(); clearInterval(timer); window.removeEventListener('online', resume); window.removeEventListener('focus', resume) }
  }, [])
  return { profile, loading }
}
