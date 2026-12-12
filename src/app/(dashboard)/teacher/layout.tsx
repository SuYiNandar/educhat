import { redirect } from 'next/navigation'
import { getIdentity } from '@/lib/auth/authorization'
export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getIdentity()
  if (!user) redirect('/login')
  if (role !== 'teacher') return <p role="alert">Teacher access required.</p>
  return children
}
