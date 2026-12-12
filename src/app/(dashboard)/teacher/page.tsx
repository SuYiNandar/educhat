'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {useUser} from '@/hooks/useUser'
import {useTeacherSubjects} from '@/hooks/useTeacherSubjects'
import {createClient} from '@/lib/supabase/client'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import {ErrorState} from '@/components/ui/State'
import ShellIcon from '@/components/dashboard/ShellIcon'
import SubjectForm from '@/components/teacher/SubjectForm'
export default function TeacherDashboard(){
 const {profile}=useUser(),owner=profile?.role==='teacher'?profile.id:undefined,subjects=useTeacherSubjects(owner)
 const [open,setOpen]=useState(false),[revision,setRevision]=useState(0),[unread,setUnread]=useState<{owner:string;value:number|null}|null>(null)
 useEffect(()=>{if(!owner)return;let active=true
  async function load(){try{const r=await createClient().from('direct_messages').select('id,conversations!inner(teacher_id)',{head:true,count:'exact'}).eq('conversations.teacher_id',owner!).eq('is_read',false).neq('sender_id',owner!);if(active)setUnread({owner:owner!,value:r.error||r.count===null?null:r.count})}catch{if(active)setUnread({owner:owner!,value:null})}}
  void load();const timer=setInterval(load,15000),refresh=()=>{if(document.visibilityState==='visible')void load()};window.addEventListener('focus',refresh);window.addEventListener('online',refresh);window.addEventListener('educhat:messages-changed',refresh)
  return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);window.removeEventListener('educhat:messages-changed',refresh)}
 },[owner,revision])
 const unreadValue=unread&&unread.owner===owner?unread.value:null
 const metrics=[{label:'Subjects',value:subjects.error?null:subjects.rows.length,description:'Subjects you manage',href:'/teacher/subjects',icon:'subjects' as const}, {label:'Info Entries',value:subjects.error?null:subjects.rows.reduce((sum,s)=>sum+s.info_count,0),description:'Information available to students',href:'/teacher/subjects',icon:'subjects' as const},{label:'Unread Messages',value:unreadValue,description:'Student messages awaiting your attention',href:'/teacher/messages',icon:'inbox' as const}]
 if(subjects.loading)return <Spinner className="mt-12"/>
 return <div className="space-y-8">
  <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 text-xs font-medium uppercase tracking-widest text-text-light">Teacher workspace</p><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Teaching overview</h2><p className="mt-2 max-w-prose text-sm leading-relaxed text-text-light">Keep your subject information clear and help students find their next step.</p></div><Button onClick={()=>setOpen(true)}><ShellIcon name="plus"/>Add Subject</Button></header>
  {subjects.error&&<ErrorState title="Subject statistics unavailable" description="We could not load your subjects and information counts." onRetry={subjects.refresh}/>}
  <div className="grid gap-4 md:grid-cols-3">{metrics.map(m=><Card key={m.label} href={m.href} label={m.label} hover><div className="mb-5 flex items-center justify-between gap-3"><p className="text-sm font-medium text-text-light">{m.label}</p><span className="rounded-control bg-primary-soft p-2 text-primary"><ShellIcon name={m.icon}/></span></div><p data-teacher-metric={m.label} className={`${m.value===null?'text-lg':'text-3xl'} font-semibold tabular-nums [overflow-wrap:anywhere]`}>{m.value===null?'Unavailable':m.value}</p><p className="mt-2 text-xs leading-relaxed text-text-light">{m.description}</p></Card>)}</div>
  {unreadValue===null&&<p role="status" className="text-sm text-text-light">Unread count unavailable. <button className="min-h-11 rounded-control px-1 text-primary underline" onClick={()=>setRevision(x=>x+1)}>Retry count</button></p>}
  <section className="rounded-card border border-border bg-panel p-5 sm:p-6"><h3 className="text-lg font-semibold">Academic management</h3><p className="mt-1 text-sm text-text-light">Manage information and respond to student questions.</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><Link className="flex min-w-0 items-start gap-3 rounded-control border border-border p-4 hover:bg-surface" href="/teacher/subjects"><span className="text-primary"><ShellIcon name="subjects"/></span><span><span className="block font-medium">Manage information</span><span className="mt-1 block text-sm leading-relaxed text-text-light">Choose a subject to add or update exams, rooms, schedules and announcements.</span></span></Link><Link className="flex min-w-0 items-start gap-3 rounded-control border border-border p-4 hover:bg-surface" href="/teacher/messages"><span className="text-primary"><ShellIcon name="inbox"/></span><span><span className="block font-medium">Open student inbox</span><span className="mt-1 block text-sm leading-relaxed text-text-light">Read student questions and continue existing conversations.</span></span></Link></div></section>
  {!subjects.error&&subjects.rows.length===0&&<section className="rounded-card border border-border bg-primary-soft p-5 sm:p-6"><h3 className="text-lg font-semibold">Set up your teaching workspace</h3><ol className="mt-4 list-inside list-decimal space-y-3 text-sm leading-relaxed"><li>Create your first subject using Add Subject.</li><li>Open it and add useful exam, room and schedule information.</li><li>Use your inbox when a student needs direct support.</li></ol></section>}
  {owner&&<SubjectForm key={owner} owner={owner} open={open} onClose={()=>setOpen(false)}/>}
 </div>
}
