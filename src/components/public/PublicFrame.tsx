'use client'
import {useSyncExternalStore,type ReactNode} from 'react'
import Link from 'next/link'
import ThemeToggle from '@/components/dashboard/ThemeToggle'
import {saveShellPreference,shellPreferences,type ThemePreference} from '@/lib/ui/shell'
import Brand from './Brand'
// Read only the enumerated appearance preference, never auth storage.
function currentTheme(){return shellPreferences(document.cookie.split('; ').find(value=>value.startsWith('educhat-theme='))?.split('=')[1]).theme}
function subscribeTheme(update:()=>void){const events=['educhat:appearance-changed','popstate','pageshow','focus'];for(const name of events)window.addEventListener(name,update);return()=>{for(const name of events)window.removeEventListener(name,update)}}
export default function PublicFrame({initialTheme,auth=false,children}:{initialTheme:ThemePreference;auth?:boolean;children:ReactNode}){
 const theme=useSyncExternalStore(subscribeTheme,currentTheme,()=>initialTheme)
 return <div data-public-theme data-theme={theme} className="flex min-h-dvh min-w-0 flex-col bg-surface text-text [overflow-wrap:anywhere]">
  <a className="skip-link" href="#public-main">Skip to main content</a>
  <header className="border-b border-border bg-panel"><nav aria-label="Public navigation" className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6"><Brand/><div className="flex items-center gap-2"><ThemeToggle compact value={theme} onChange={value=>{saveShellPreference('educhat-theme',value);window.dispatchEvent(new Event('educhat:appearance-changed'))}}/>{!auth&&<><Link href="/login" className="inline-flex min-h-11 items-center rounded-control px-3 text-sm font-medium">Sign In</Link><Link href="/register" className="hidden min-h-11 items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-dark sm:inline-flex">Get Started</Link></>}</div></nav></header>
  <main id="public-main" tabIndex={-1} className="min-w-0 flex-1">{children}</main>
  <footer className="border-t border-border px-4 py-6 text-sm text-text-light"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4"><p>EduChat · Subject learning support</p><nav aria-label="Footer navigation" className="flex flex-wrap gap-4"><Link href="/" className="inline-flex min-h-11 items-center rounded-control">Home</Link><Link href="/login" className="inline-flex min-h-11 items-center rounded-control">Sign In</Link><Link href="/register" className="inline-flex min-h-11 items-center rounded-control">Student registration</Link></nav></div></footer>
 </div>
}
