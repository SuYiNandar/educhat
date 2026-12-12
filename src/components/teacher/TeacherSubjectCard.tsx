import Link from 'next/link'
import SubjectDetails from './SubjectDetails'
import Button from '@/components/ui/Button'
import ShellIcon from '@/components/dashboard/ShellIcon'
import type {TeacherSubject} from '@/lib/teacher/data'
export default function TeacherSubjectCard({subject,onDelete}:{subject:TeacherSubject;onDelete?:(s:TeacherSubject)=>void}){
 return <article data-teacher-subject={subject.id} className="flex min-w-0 flex-col rounded-card border border-border bg-panel p-5 sm:p-6">
  <div className="mb-5 flex items-center gap-2 text-primary"><ShellIcon name="subjects"/><span className="text-xs font-medium">Your subject</span></div>
  <h3 dir="auto" className="line-clamp-2 text-lg font-semibold leading-relaxed [overflow-wrap:anywhere]">{subject.name}</h3>
  <p dir="auto" className="mt-2 line-clamp-2 whitespace-pre-wrap text-sm leading-relaxed text-text-light [overflow-wrap:anywhere]">{subject.description||'No description provided.'}</p>
  <SubjectDetails subject={subject}/>
  <p className="mt-3 text-xs text-text-light">{subject.info_count} information {subject.info_count===1?'entry':'entries'}</p>
  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
   <Link href={`/teacher/subjects/${subject.id}`} aria-label={`Manage ${subject.name}`} className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-medium text-primary">Manage Subject<ShellIcon name="chevron"/></Link>
   {onDelete&&<Button variant="ghost" aria-label={`Delete subject ${subject.name}`} onClick={()=>onDelete(subject)}>Delete</Button>}
  </div>
 </article>
}
