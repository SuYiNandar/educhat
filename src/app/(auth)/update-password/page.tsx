import { createClient } from '@/lib/supabase/server'
import UpdatePasswordForm from '@/components/auth/UpdatePasswordForm'
import Link from 'next/link'
export default async function UpdatePasswordPage() {
  const client = await createClient()
  const { data: { user }, error } = await client.auth.getUser()
  if (error || !user) return <section className="space-y-4"><h1 className="text-2xl font-semibold">Reset link required</h1><p>Open the password reset link from your email. It may have expired or already been used.</p><Link href="/forgot-password" className="inline-flex min-h-11 items-center text-primary underline">Request a new reset link</Link></section>
  return <UpdatePasswordForm userId={user.id} email={user.email || 'your account'}/>
}
