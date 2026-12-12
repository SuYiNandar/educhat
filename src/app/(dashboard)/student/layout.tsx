import { redirect } from 'next/navigation'
import { getIdentity } from '@/lib/auth/authorization'
export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getIdentity()
  if (!user) redirect('/login')
  if (role !== 'student') return <p role="alert">Student access required.</p>
  return children
}
