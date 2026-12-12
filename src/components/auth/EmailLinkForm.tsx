'use client'
import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { mapSupabaseAuthError } from '@/lib/authErrors'

export default function EmailLinkForm({ mode }: { mode: 'recovery' | 'confirmation' }) {
  const recovery = mode === 'recovery', lock = useRef(false)
  const [email, setEmail] = useState(''), [loading, setLoading] = useState(false), [error, setError] = useState(''), [fieldError, setFieldError] = useState(''), [sent, setSent] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (lock.current) return
    const field = event.currentTarget.elements.namedItem('email') as HTMLInputElement
    const invalid = !email.trim() ? 'Enter your email.' : field.validity.typeMismatch ? 'Enter a valid email address.' : ''
    setFieldError(invalid); setError(''); setSent(false)
    if (invalid) { field.focus(); return }
    lock.current = true; setLoading(true)
    try {
      const client = createClient(), callback = `${window.location.origin}/auth/callback`
      const { error } = recovery
        ? await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${callback}?next=/update-password` })
        : await client.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: callback } })
      if (error) setError(mapSupabaseAuthError(error.message))
      else setSent(true)
    } catch { setError('Unable to connect. Please try again.') }
    finally { lock.current = false; setLoading(false) }
  }
  return <form method="post" onSubmit={submit} noValidate aria-label={recovery ? 'Password recovery form' : 'Resend confirmation form'} aria-busy={loading} className="space-y-6 rounded-dialog border border-border bg-panel p-5 sm:p-8">
    <header><h1 className="text-2xl font-semibold">{recovery ? 'Reset your password' : 'Resend confirmation'}</h1><p className="mt-3 text-sm text-text-light">{recovery ? 'Request a secure link to choose a new password.' : 'Request another confirmation link for your student account.'}</p></header>
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    {sent && <p role="status" className="text-sm text-success">If an eligible account exists, an email has been requested. Check your inbox and spam folder. Wait a minute before requesting another link.</p>}
    <fieldset disabled={loading} className="min-w-0 space-y-5"><Input id="email" name="email" type="email" autoComplete="email" label="Email" value={email} onChange={e => setEmail(e.target.value)} required error={fieldError}/><Button type="submit" loading={loading} className="w-full">{recovery ? 'Send reset link' : 'Send confirmation link'}</Button></fieldset>
    <Link href="/login" className="inline-flex min-h-11 items-center text-sm text-primary underline">Back to sign in</Link>
  </form>
}
