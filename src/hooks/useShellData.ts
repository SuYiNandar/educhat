'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { loadDisplayTitle, mapLimited } from '@/lib/student/data'
import type { AiChatSession, Profile } from '@/types'
export interface RecentChat { id: string; title: string; href?: string }
interface ShellData { owner: string; unread: number | null; recent: RecentChat[]; unavailable: boolean }
export function useShellData(profile: Profile | null, pathname: string) {
  const [data, setData] = useState<ShellData | null>(null)
  const id = profile?.id, role = profile?.role
  useEffect(() => {
    if (!id || !role) return
    const client = createClient()
    let active = true, revision = 0
    async function refresh() {
      const current = ++revision
      try {
        if (role === 'teacher') {
          const result = await client.from('direct_messages').select('id, conversations!inner(teacher_id)', { count: 'exact', head: true }).eq('conversations.teacher_id', id).eq('is_read', false).neq('sender_id', id)
          if (result.error || result.count === null) throw Error('Unavailable')
          if (active && current === revision) setData({ owner: id!, unread: result.count, recent: [], unavailable: false })
        } else {
          const result = await client.from('ai_chat_sessions').select('*,subject:subjects(name)').eq('student_id', id).order('updated_at', { ascending: false }).limit(3)
          if (result.error || !result.data || result.data.some(row => row.student_id !== id)) throw Error('Unavailable')
          const recent = await mapLimited(result.data, 3, async row => ({id:row.id,href:row.scope==='campus'?`/student/campus-assistant/${row.id}`:`/student/chat/${row.id}`,title:await loadDisplayTitle(client,row as unknown as AiChatSession)}))
          if (active && current === revision) setData({ owner: id!, unread: null, recent, unavailable: false })
        }
      } catch { if (active && current === revision) setData({ owner: id!, unread: null, recent: [], unavailable: true }) }
    }
    void refresh()
    const onFocus = () => { if (document.visibilityState === 'visible') void refresh() }
    window.addEventListener('focus', onFocus)
    window.addEventListener('educhat:history-changed', onFocus)
    window.addEventListener('educhat:messages-changed', onFocus)
    document.addEventListener('visibilitychange', onFocus)
    const timer = window.setInterval(onFocus, 30000)
    const channel = role === 'teacher' ? client.channel(`shell-inbox-${id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'direct_messages' }, () => { void refresh() }).subscribe(status => { if (status === 'SUBSCRIBED') void refresh() }) : null
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', onFocus); window.removeEventListener('educhat:history-changed', onFocus); window.removeEventListener('educhat:messages-changed', onFocus); document.removeEventListener('visibilitychange', onFocus); if (channel) void client.removeChannel(channel) }
  }, [id, role, pathname])
  // Never display a prior account's data while a new trusted profile loads.
  return data?.owner === id ? data : null
}
