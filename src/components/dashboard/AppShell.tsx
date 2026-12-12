'use client'
import { useEffect,useState,type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useUser } from '@/hooks/useUser'
import { useShellData } from '@/hooks/useShellData'
import { saveShellPreference,shellContext,type ThemePreference } from '@/lib/ui/shell'
import { ToastProvider } from '@/components/ui/Toast'
import Spinner from '@/components/ui/Spinner'
import ConversationViewport from './ConversationViewport'
import Sidebar from './Sidebar'
import PageHeader from './Header'
import MobileDrawer from './MobileDrawer'
export default function AppShell({children,initialTheme,initialCollapsed,campusAvailable=false}:{campusAvailable?:boolean;children:ReactNode;initialTheme:ThemePreference;initialCollapsed:boolean}){
 const {profile,loading}=useUser(),pathname=usePathname(),data=useShellData(profile,pathname)
 const [theme,setTheme]=useState(initialTheme),[collapsed,setCollapsed]=useState(initialCollapsed),[mobileOpen,setMobileOpen]=useState(false)
 useEffect(()=>{
  const desktop=window.matchMedia('(min-width:1024px)'),close=()=>{if(desktop.matches)setMobileOpen(false)},back=()=>setMobileOpen(false)
  desktop.addEventListener('change',close);window.addEventListener('popstate',back)
  return()=>{desktop.removeEventListener('change',close);window.removeEventListener('popstate',back)}
 },[])
 const changeTheme=(value:ThemePreference)=>{setTheme(value);saveShellPreference('educhat-theme',value)}
 const toggle=()=>{setCollapsed(!collapsed);saveShellPreference('educhat-sidebar',collapsed?'expanded':'collapsed')}
 const conversation=profile?shellContext(pathname,profile.role).conversation:false
 const shared=profile?{profile,campusAvailable,theme,onThemeChange:changeTheme,recent:data?.recent||[],unread:data?.unread??null,unavailable:data?.unavailable}:null
 return <div data-theme={theme} className="workspace-theme min-w-0 bg-surface text-text">
  <ConversationViewport enabled>
   <a href="#main-content" className="skip-link">Skip to main content</a>
   {loading?<div className="flex flex-1 items-center justify-center"><Spinner/></div>:!profile||!shared?<div className="flex flex-1 items-center justify-center"><p className="text-text-light">Please log in to continue.</p></div>:<>
    <MobileDrawer open={mobileOpen} onClose={()=>setMobileOpen(false)}><Sidebar {...shared} onClose={()=>setMobileOpen(false)}/></MobileDrawer>
    <div className="hidden min-h-0 shrink-0 lg:flex"><Sidebar {...shared} collapsed={collapsed} onToggle={toggle}/></div>
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
     <PageHeader profile={profile} pathname={pathname} onMenuToggle={()=>setMobileOpen(true)} menuOpen={mobileOpen} theme={theme} onThemeChange={changeTheme}/>
     <ToastProvider><main id="main-content" tabIndex={-1} className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 sm:pb-6 lg:px-8 ${conversation?'shell-conversation':''}`}>
      <h1 className="sr-only">{shellContext(pathname,profile.role).title}</h1>
      <div className="mx-auto flex min-h-0 w-full min-w-0 max-w-7xl flex-1 flex-col">{children}</div>
     </main></ToastProvider>
    </div>
   </>}
  </ConversationViewport>
 </div>
}
