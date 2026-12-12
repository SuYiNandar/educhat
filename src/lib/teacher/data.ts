import type { SupabaseClient } from '@supabase/supabase-js'
import type { Subject, SubjectInfo } from '@/types'
export const categories = [
  {value:'exam',label:'Exam'}, {value:'room',label:'Room'}, {value:'schedule',label:'Schedule'},
  {value:'announcement',label:'Announcement'}, {value:'general',label:'General'},
] as const
export type TeacherSubject = Subject & {info_count:number}
const projection='id,teacher_id,name,description,created_at,updated_at,subject_info(count)'
/** Full authorized collection, paged to avoid silent PostgREST row-limit truncation. */
export async function loadTeacherSubjects(db:SupabaseClient,owner:string):Promise<TeacherSubject[]> {
  const rows:TeacherSubject[]=[]
  for(let offset=0;;offset+=500){
    const {data,error}=await db.from('subjects').select(projection).eq('teacher_id',owner).order('created_at',{ascending:false}).order('id').range(offset,offset+499)
    if(error||!data)throw Error('SUBJECTS_UNAVAILABLE')
    for(const row of data){const count=row.subject_info?.[0]?.count;if(row.teacher_id!==owner||!Number.isInteger(count)||count<0)throw Error('SUBJECTS_UNAVAILABLE');rows.push({...row,info_count:count})}
    if(data.length<500)return rows
  }
}
export async function loadTeacherSubject(db:SupabaseClient,id:string):Promise<{subject:Subject;info:SubjectInfo[]}> {
  const {data:subject,error}=await db.from('subjects').select('id,teacher_id,name,description,created_at,updated_at').eq('id',id).single()
  if(error||!subject)throw Error('SUBJECT_UNAVAILABLE')
  const info:SubjectInfo[]=[]
  for(let offset=0;;offset+=500){
    const {data,error}=await db.from('subject_info').select('id,subject_id,title,content,category,created_at,updated_at').eq('subject_id',id).order('created_at',{ascending:false}).order('id').range(offset,offset+499)
    if(error||!data||data.some(row=>row.subject_id!==id))throw Error('INFORMATION_UNAVAILABLE')
    info.push(...data);if(data.length<500)return {subject,info}
  }
}
export function filterTeacherSubjects(rows:TeacherSubject[],query:string){const q=query.normalize('NFC').trim().toLocaleLowerCase();return rows.filter(r=>`${r.name} ${r.description||''}`.normalize('NFC').toLocaleLowerCase().includes(q))}
export function informationErrors(title:string,content:string){return {title:title.trim()?'':'Enter a title.',content:content.trim()?'':'Enter the information students need.'}}
