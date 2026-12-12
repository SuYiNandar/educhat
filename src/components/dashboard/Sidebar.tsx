'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Profile } from '@/types'
import { navigationActive, type ThemePreference } from '@/lib/ui/shell'
import type { RecentChat } from '@/hooks/useShellData'
import IconButton from '@/components/ui/IconButton'
import Tooltip from '@/components/ui/Tooltip'
import NavigationItem from './NavigationItem'
import ShellIcon, { type ShellIconName } from './ShellIcon'
import AccountMenu from './AccountMenu'
import ThemeToggle from './ThemeToggle'
interface Props { profile:Profile;collapsed?:boolean;onToggle?:()=>void;onClose?:()=>void;theme:ThemePreference;onThemeChange:(value:ThemePreference)=>void;recent:RecentChat[];unread:number|null;unavailable?:boolean;campusAvailable?:boolean }
export default function Sidebar({profile,collapsed=false,onToggle,onClose,theme,onThemeChange,recent,unread,unavailable,campusAvailable=false}:Props){
 const path=usePathname(),teacher=profile.role==='teacher'
 const links:{href:string;label:string;icon:ShellIconName;description?:string;badge?:number|null}[]=teacher?[{href:'/teacher',label:'Overview',icon:'overview'},{href:'/teacher/subjects',label:'My subjects',icon:'subjects'},{href:'/teacher/messages',label:'Student inbox',icon:'inbox',badge:unread}]:[{href:'/student',label:'Overview',icon:'overview'},{href:'/student/ai-chats',label:'AI conversations',description:'Chat history',icon:'chat'},{href:'/student/messages',label:'Teacher messages',icon:'inbox'}]
 if(!teacher&&campusAvailable)links.splice(1,0,{href:'/student/campus-assistant',label:'Campus Assistant',icon:'subjects'})
 const newChat=<Link href="/student#student-subject-search" onClick={onClose} aria-label="New chat — choose a subject" className={`flex min-h-11 items-center justify-center rounded-control border border-input-border bg-panel text-sm font-medium text-text hover:bg-surface-dark ${collapsed?'w-11':'w-full gap-2 px-3'}`}><ShellIcon name="plus" />{!collapsed&&'New chat'}</Link>
 return <aside data-sidebar-mode={collapsed?'collapsed':'expanded'} className={`flex h-full min-h-0 shrink-0 flex-col border-r border-border bg-panel ${collapsed?'w-20 items-center':'w-64'}`}>
  <div className={`flex min-h-20 shrink-0 items-center ${collapsed?'flex-col gap-1 py-3':'gap-2 px-4 py-4'}`}>
   <Link href={teacher?'/teacher':'/student'} aria-label="EduChat overview" onClick={onClose} className={`flex min-w-0 items-center gap-2.5 rounded-lg ${collapsed?'':'flex-1'}`}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ShellIcon name="subjects" /></span>{!collapsed&&<span className="min-w-0"><span className="block text-base font-semibold tracking-tight text-text">EduChat</span><span className="block text-[11px] font-medium text-text-light">Academic workspace</span></span>}</Link>
   {onClose?<IconButton data-autofocus label="Close navigation" onClick={onClose}><ShellIcon name="close" /></IconButton>:onToggle&&<IconButton label={collapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!collapsed} onClick={onToggle}><ShellIcon name={collapsed?'expand':'collapse'} className="h-[18px] w-[18px]" /></IconButton>}
  </div>
  {!teacher&&<div className={`shrink-0 pb-5 ${collapsed?'px-0':'px-4'}`}>{collapsed?<Tooltip content="New chat — choose a subject" side="right">{newChat}</Tooltip>:newChat}</div>}
  <div className={`min-h-0 w-full flex-1 overflow-y-auto overscroll-contain ${collapsed?'px-[18px]':'px-3'}`}>
   {!collapsed&&<p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-text-light">{teacher?'Teaching':'Workspace'}</p>}
   <nav aria-label={`${profile.role} navigation`} className={`space-y-1 ${collapsed?'flex flex-col items-center':''}`}>{links.map(link=><NavigationItem key={link.href} {...link} icon={<ShellIcon name={link.icon}/>} active={navigationActive(path,link.href)} onNavigate={onClose} collapsed={collapsed}/>)}</nav>
   {!collapsed&&!teacher&&recent.length>0&&<div className="mt-8"><p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-text-light">Recent conversations</p><nav aria-label="Recent AI conversations" className="space-y-1">{recent.map(chat=><Link key={chat.id} href={chat.href || `/student/chat/${chat.id}`} onClick={onClose} aria-current={path===(chat.href || `/student/chat/${chat.id}`)?'page':undefined} className="block min-w-0 truncate rounded-control px-3 py-2 text-xs text-text-light hover:bg-surface-dark hover:text-text">{chat.title||'Untitled conversation'}</Link>)}</nav></div>}
   {unavailable&&!collapsed&&<p role="status" className="mt-4 px-3 text-xs text-text-light">{teacher?'Unread count unavailable':'Recent conversations unavailable'}</p>}
  </div>
  <div className={`w-full shrink-0 space-y-1 border-t border-border pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 ${collapsed?'px-[18px]':'px-3'}`}>
   <ThemeToggle value={theme} onChange={onThemeChange} compact={collapsed} upward/>
   <AccountMenu profile={profile} compact={collapsed} upward/>
  </div>
 </aside>
}
