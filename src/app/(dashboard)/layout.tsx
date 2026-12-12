import { cookies } from 'next/headers'
import AppShell from '@/components/dashboard/AppShell'
import { shellPreferences } from '@/lib/ui/shell'
export default async function DashboardLayout({children}:{children:React.ReactNode}){
 const jar=await cookies()
 const preferences=shellPreferences(jar.get('educhat-theme')?.value,jar.get('educhat-sidebar')?.value)
 return <AppShell campusAvailable={process.env.CAMPUS_SCHEMA_READY === 'true'} initialTheme={preferences.theme} initialCollapsed={preferences.collapsed}>{children}</AppShell>
}
