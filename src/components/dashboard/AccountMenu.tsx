'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import DropdownMenu from '@/components/ui/DropdownMenu'
import Avatar from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
import ShellIcon from './ShellIcon'
export default function AccountMenu({ profile, compact = false, upward = false }: { profile: Profile; compact?: boolean; upward?: boolean }) {
  const router = useRouter(), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  async function signOut() {
    if (busy) return
    setBusy(true); setError('')
    try { const result = await createClient().auth.signOut(); if (result.error) throw Error('Unavailable'); router.push('/login'); router.refresh() }
    catch { setError('Could not sign out. Please retry.'); setBusy(false) }
  }
  return <div className="min-w-0">
    <DropdownMenu label="Account menu" placement={upward ? 'top-start' : 'bottom-end'} triggerClassName={`max-w-full ${compact ? 'h-11 w-11 p-1.5' : 'w-full justify-start gap-3 px-2 py-2'}`} triggerContent={<>
      <Avatar name={profile.full_name} decorative className="h-8 w-8 rounded-lg" />
      {!compact && <><span className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-medium text-text">{profile.full_name}</span><span className="block text-xs capitalize text-text-light">{profile.role} account</span></span><ShellIcon name="chevron" className="h-4 w-4 shrink-0" /></>}
    </>} menuHeader={<div className="max-w-64 border-b border-border px-3 py-3 text-sm [overflow-wrap:anywhere]"><p className="font-medium text-text">{profile.full_name}</p><p className="mt-1 text-xs text-text-light">{profile.email}</p></div>} items={[{ id:'logout', label:busy?'Signing out…':'Sign Out', disabled:busy, onSelect:()=>{ void signOut() } }]} />
    {error && <p role="alert" className="mt-2 text-xs text-danger [overflow-wrap:anywhere]">{error}</p>}
  </div>
}
