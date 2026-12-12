'use client'
import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import PasswordField from './PasswordField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { mapSupabaseAuthError } from '@/lib/authErrors'

export default function UpdatePasswordForm({ userId, email }: { userId: string; email: string }) {
  const lock = useRef(false)
  const [password, setPassword] = useState(''), [confirmation, setConfirmation] = useState(''), [loading, setLoading] = useState(false), [error, setError] = useState(''), [done, setDone] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (lock.current || done) return
    if (password.length < 6 || password !== confirmation) { setError(password.length < 6 ? 'Use at least 6 characters.' : 'Passwords must match.'); return }
    lock.current = true; setLoading(true); setError('')
    try {
      const client = createClient(), { data, error: identityError } = await client.auth.getUser()
      if (identityError || data.user?.id !== userId) { setError('This reset session has expired or the account has changed. Request a new reset link.'); return }
      const result = await client.auth.updateUser({ password })
      if (result.error) { setError(mapSupabaseAuthError(result.error.message)); return }
      setPassword(''); setConfirmation(''); setDone(true)
      try { const { error } = await client.auth.signOut({ scope: 'global' }); if (error) setError('Password updated, but sign-out could not complete. Please sign out before signing in again.') }
      catch { setError('Password updated, but sign-out could not complete. Please sign out before signing in again.') }
    } catch { setError('Unable to connect. Please try again.') }
    finally { lock.current = false; setLoading(false) }
  }
  return <form method="post" onSubmit={submit} noValidate aria-label="Update password form" aria-busy={loading} className="space-y-6 rounded-dialog border border-border bg-panel p-5 sm:p-8">
    <header><h1 className="text-2xl font-semibold">Choose a new password</h1><p className="mt-3 break-all text-sm text-text-light">Updating the password for {email}.</p></header>
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    {done ? <><p role="status" className="text-sm text-success">Your password has been updated.</p><Link href="/login" className="inline-flex min-h-11 items-center text-primary underline">Sign in with your new password</Link></> : <fieldset disabled={loading} className="min-w-0 space-y-5"><PasswordField registration value={password} onChange={setPassword} disabled={loading}/><Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" label="Confirm new password" required value={confirmation} onChange={e => setConfirmation(e.target.value)}/><Button type="submit" loading={loading} className="w-full">Update password</Button></fieldset>}
    {!done && <Link href="/forgot-password" className="inline-flex min-h-11 items-center text-sm text-primary underline">Request a new reset link</Link>}
  </form>
}
