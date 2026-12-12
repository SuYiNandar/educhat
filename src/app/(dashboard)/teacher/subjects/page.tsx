'use client'
import {useRef,useState} from 'react'
import {useUser} from '@/hooks/useUser'
import {useTeacherSubjects} from '@/hooks/useTeacherSubjects'
import {filterTeacherSubjects,type TeacherSubject} from '@/lib/teacher/data'
import {createClient} from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Spinner from '@/components/ui/Spinner'
import {EmptyState,ErrorState} from '@/components/ui/State'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import SubjectForm from '@/components/teacher/SubjectForm'
import TeacherSubjectCard from '@/components/teacher/TeacherSubjectCard'
import ShellIcon from '@/components/dashboard/ShellIcon'
import {useToast} from '@/components/ui/Toast'
export default function TeacherSubjectsPage(){
 const {profile}=useUser(),owner=profile?.role==='teacher'?profile.id:undefined,data=useTeacherSubjects(owner),notify=useToast()
 const [query,setQuery]=useState(''),[open,setOpen]=useState(false),[deleting,setDeleting]=useState<TeacherSubject|null>(null),busy=useRef(false)
 const visible=filterTeacherSubjects(data.rows,query)
 async function remove(){if(busy.current)throw Error('BUSY');if(!owner||deleting?.teacher_id!==owner)throw Error('DENIED');busy.current=true;try{const r=await createClient().from('subjects').delete().eq('id',deleting.id).eq('teacher_id',owner).select('id').single();if(r.error||!r.data)throw Error('DELETE_FAILED');notify('Subject deleted.');window.dispatchEvent(new Event('educhat:teacher-subjects-changed'))}finally{busy.current=false}}
 if(data.loading)return <Spinner className="mt-12"/>
 return <div className="space-y-6 [overflow-wrap:anywhere]">
  <header className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your Subjects</h2><p className="mt-2 text-sm leading-relaxed text-text-light">Organize the information students need for each subject.</p></div><Button onClick={()=>setOpen(true)}><ShellIcon name="plus"/>Add Subject</Button></header>
  {data.error?<ErrorState title="Subjects could not load" description="Your subject list is unavailable. Please retry." onRetry={data.refresh}/>:data.rows.length===0?<EmptyState title="No subjects yet" description="Create a subject, then add exams, room details, schedules and announcements."/>:<>
   <div className="flex flex-wrap items-end justify-between gap-3"><div className="w-full max-w-md"><Input id="teacher-subject-search" name="subjectSearch" label="Search subjects" type="search" autoComplete="off" placeholder="Subject name or description" value={query} onChange={e=>setQuery(e.target.value)}/></div><p role="status" className="pb-3 text-sm text-text-light">{visible.length} of {data.rows.length} subjects</p></div>
   {visible.length===0?<EmptyState title="No matching subjects" description="Try another subject name or description." action={<Button variant="outline" onClick={()=>setQuery('')}>Clear search</Button>}/>:<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visible.map(s=><TeacherSubjectCard key={s.id} subject={s} onDelete={setDeleting}/>)}</div>}
  </>}
  {owner&&<SubjectForm key={owner} owner={owner} open={open} onClose={()=>setOpen(false)}/>}
  <ConfirmDialog isOpen={!!deleting&&deleting.teacher_id===owner} onClose={()=>setDeleting(null)} onConfirm={remove} title="Delete subject?" description={`Delete “${deleting?.name??''}” and its information and AI conversations? This cannot be undone. Direct messages will be retained without the subject link.`} confirmLabel="Delete subject" destructive/>
 </div>
}
