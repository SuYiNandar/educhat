'use client'
import {useEffect,useRef,useState} from 'react'
import {useParams} from 'next/navigation'
import Link from 'next/link'
import {createClient} from '@/lib/supabase/client'
import {useUser} from '@/hooks/useUser'
import {canManageSubject} from '@/lib/ui/ownership'
import {categories,loadTeacherSubject} from '@/lib/teacher/data'
import {useToast} from '@/components/ui/Toast'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import {EmptyState,ErrorState} from '@/components/ui/State'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import InformationForm from '@/components/teacher/InformationForm'
import SubjectDetails from '@/components/teacher/SubjectDetails'
import type {Subject,SubjectInfo} from '@/types'
export default function SubjectDetailPage(){
 const {subjectId}=useParams<{subjectId:string}>(),{profile}=useUser(),owner=profile?.role==='teacher'?profile.id:undefined,key=`${owner}:${subjectId}`,notify=useToast()
 const [revision,setRevision]=useState(0),[state,setState]=useState<{key:string;subject:Subject|null;info:SubjectInfo[];error:boolean}|null>(null),[filter,setFilter]=useState('all'),[open,setOpen]=useState(false),[editing,setEditing]=useState<SubjectInfo|null>(null),[deleting,setDeleting]=useState<SubjectInfo|null>(null),busy=useRef(false)
 useEffect(()=>{if(!owner)return;let active=true;loadTeacherSubject(createClient(),subjectId).then(r=>{if(active)setState({key,...r,error:false})}).catch(()=>{if(active)setState({key,subject:null,info:[],error:true})});return()=>{active=false}},[owner,subjectId,key,revision])
 const current=state?.key===key?state:null,subject=current?.subject??null,isOwner=canManageSubject(profile,subject),info=current?.info??[],visible=filter==='all'?info:info.filter(i=>(i.category||'general')===filter)
 function add(){if(!isOwner)return;setEditing(null);setOpen(true)}
 function edit(row:SubjectInfo){if(!isOwner)return;setEditing(row);setOpen(true)}
 async function remove(){if(busy.current)throw Error('BUSY');if(!isOwner||deleting?.subject_id!==subjectId)throw Error('DENIED');busy.current=true;try{const r=await createClient().from('subject_info').delete().eq('id',deleting.id).eq('subject_id',subjectId).select('id').single();if(r.error||!r.data)throw Error('DELETE_FAILED');setRevision(x=>x+1);notify('Information deleted.');window.dispatchEvent(new Event('educhat:teacher-subjects-changed'))}finally{busy.current=false}}
 if(!current)return <Spinner className="mt-12"/>
 if(current.error||!subject)return <div className="space-y-4"><Link href="/teacher/subjects" className="inline-flex min-h-11 items-center rounded-control text-sm text-primary">Back to Subjects</Link><ErrorState title="Subject unavailable" description="We could not load this subject and its information. Retry or choose another subject." onRetry={()=>setRevision(x=>x+1)}/></div>
 return <div className="space-y-6 [overflow-wrap:anywhere]">
  <Link href="/teacher/subjects" aria-label="Back to subjects" className="inline-flex min-h-11 items-center rounded-control text-sm text-primary">← My subjects</Link>
  <header className="rounded-card border border-border bg-panel p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><Badge variant={isOwner?'primary':'default'}>{isOwner?'Editable subject':'Read-only subject'}</Badge>{isOwner&&<Button onClick={add}>Add Info</Button>}</div><h2 dir="auto" className="mt-4 line-clamp-2 text-2xl font-semibold leading-relaxed tracking-tight">{subject.name}</h2><p dir="auto" className="mt-2 line-clamp-3 max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-text-light">{subject.description||'No description provided.'}</p><SubjectDetails subject={subject}/><p className="mt-3 text-xs text-text-light">{info.length} information {info.length===1?'entry':'entries'}</p></header>
  {!isOwner&&<p role="status" className="rounded-control border border-border bg-panel p-4 text-sm text-text-light">This course information is read-only for your account.</p>}
  <section aria-label="Subject information" className="space-y-5">
   <div><h3 className="text-lg font-semibold">Subject information</h3><p className="mt-1 text-sm text-text-light">Exams, rooms, schedules and updates for this subject.</p></div>
   <div role="group" aria-label="Filter information by category" className="flex flex-wrap gap-2">{[{value:'all',label:'All'},...categories].map(c=><Button key={c.value} variant={filter===c.value?'primary':'outline'} aria-pressed={filter===c.value} onClick={()=>setFilter(c.value)}>{c.label} <span className="tabular-nums">{c.value==='all'?info.length:info.filter(i=>(i.category||'general')===c.value).length}</span></Button>)}</div>
   {info.length===0?<EmptyState title="No information added yet" description={isOwner?'Use Add Info to share details students can ask about.':'No subject information is available yet.'}/>:visible.length===0?<EmptyState title="No information in this category" description="Choose another category to see existing information." action={<Button variant="outline" onClick={()=>setFilter('all')}>Show all information</Button>}/>:<div className="space-y-4">{visible.map(row=><article key={row.id} data-information-id={row.id} className="rounded-card border border-border bg-panel p-5 sm:p-6"><Badge>{categories.find(c=>c.value===row.category)?.label||'General'}</Badge><h4 dir="auto" className="mt-3 text-lg font-semibold leading-relaxed">{row.title}</h4><p dir="auto" className="mt-3 max-w-prose whitespace-pre-wrap text-base leading-relaxed text-text-light">{row.content}</p>{isOwner&&<div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-3"><Button variant="outline" aria-label={`Edit information ${row.title}`} onClick={()=>edit(row)}>Edit</Button><Button variant="ghost" aria-label={`Delete information ${row.title}`} onClick={()=>setDeleting(row)}>Delete</Button></div>}</article>)}</div>}
  </section>
  <InformationForm key={`${key}:${editing?.id??'new'}`} subjectId={subjectId} editing={editing} open={open} canManage={isOwner} onClose={()=>setOpen(false)} onSaved={()=>setRevision(x=>x+1)}/>
  <ConfirmDialog isOpen={!!deleting&&isOwner} onClose={()=>setDeleting(null)} onConfirm={remove} title="Delete information?" description={`Delete “${deleting?.title??''}” from this subject? This cannot be undone.`} confirmLabel="Delete information" destructive/>
 </div>
}
