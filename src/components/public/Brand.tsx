import Link from 'next/link'
import ShellIcon from '@/components/dashboard/ShellIcon'
export default function Brand(){return <Link href="/" aria-label="EduChat home" className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-control"><span className="flex h-9 w-9 items-center justify-center rounded-card bg-primary text-primary-foreground"><ShellIcon name="subjects"/></span><span className="text-lg font-semibold tracking-tight">EduChat</span></Link>}
