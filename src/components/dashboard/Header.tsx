'use client'
import Link from 'next/link'
import { shellContext } from '@/lib/ui/shell'
import type { ThemePreference } from '@/lib/ui/shell'
import type { Profile } from '@/types'
import IconButton from '@/components/ui/IconButton'
import AccountMenu from './AccountMenu'
import ThemeToggle from './ThemeToggle'
import ShellIcon from './ShellIcon'
export default function PageHeader({profile,pathname,onMenuToggle,menuOpen,theme,onThemeChange}:{profile:Profile;pathname:string;onMenuToggle:()=>void;menuOpen:boolean;theme:ThemePreference;onThemeChange:(value:ThemePreference)=>void}){
 const context=shellContext(pathname,profile.role)
 return <header className={`z-10 flex min-h-16 shrink-0 items-center gap-2 border-b border-border bg-panel px-3 pt-[env(safe-area-inset-top)] sm:px-6 ${context.conversation?'lg:hidden':''}`}>
  <div className="lg:hidden"><IconButton label="Open menu" aria-controls="mobile-navigation" aria-expanded={menuOpen} onClick={onMenuToggle}><ShellIcon name="menu"/></IconButton></div>
  <nav aria-label="Breadcrumb" className="min-w-0 flex-1 text-xs text-text-light"><ol className="flex min-w-0 items-center gap-2">
   <li className="hidden shrink-0 sm:block"><Link href={context.home} className="rounded hover:text-text">{profile.role==='teacher'?'Teaching':'Workspace'}</Link></li>
   <li aria-hidden="true" className="hidden sm:block"><ShellIcon name="chevron" className="h-3 w-3"/></li>
   {context.parent&&<><li className="min-w-0 truncate"><Link href={context.parent.href} className="rounded hover:text-text">{context.parent.label}</Link></li><li aria-hidden="true" className="hidden shrink-0 sm:block"><ShellIcon name="chevron" className="h-3 w-3"/></li></>}
   <li aria-current="page" className={`min-w-0 truncate font-medium text-text ${context.parent?'hidden sm:block':''}`}>{context.title}</li>
  </ol></nav>
  <div className="flex shrink-0 items-center gap-1"><ThemeToggle value={theme} onChange={onThemeChange} compact/><div className="lg:hidden"><AccountMenu profile={profile} compact/></div></div>
 </header>
}
