'use client'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import Tooltip from '@/components/ui/Tooltip'
import type { ReactNode } from 'react'
export default function NavigationItem({ href, label, icon, active=false, onNavigate, collapsed=false, description, badge }: { href:string;label:string;icon?:ReactNode;active?:boolean;onNavigate?:()=>void;collapsed?:boolean;description?:string;badge?:number|null }) {
  const link=<Link href={href} aria-label={label} aria-current={active?'page':undefined} onClick={onNavigate} className={cn('relative flex min-h-11 min-w-0 items-center rounded-control text-sm font-medium transition-colors',collapsed?'h-11 w-11 justify-center':'w-full gap-3 px-3 py-2.5',active?'bg-primary-soft text-primary':'text-text-light hover:bg-surface-dark hover:text-text')}>
    <span aria-hidden="true" className="inline-flex shrink-0">{icon}</span>
    <span className={collapsed?'sr-only':'min-w-0 flex-1'}>{label}{description&&!collapsed&&<span className="mt-0.5 block text-xs font-normal text-text-light">{description}</span>}</span>
    {badge!==null&&badge!==undefined&&badge>0&&<span aria-label={`${badge} unread messages`} className={cn('rounded-full bg-primary text-primary-foreground text-[10px] font-semibold',collapsed?'absolute right-0 top-0 min-w-4 px-1 text-center':'shrink-0 px-1.5 py-0.5')}>{badge>99?'99+':badge}</span>}
  </Link>
  return collapsed?<Tooltip side="right" content={label}>{link}</Tooltip>:link
}
