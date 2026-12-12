'use client'
import {useCallback,useEffect,useState} from 'react'
import {createClient} from '@/lib/supabase/client'
import {loadTeacherSubjects,type TeacherSubject} from '@/lib/teacher/data'
export function useTeacherSubjects(owner?:string){
 const [revision,setRevision]=useState(0),[state,setState]=useState<{owner:string;rows:TeacherSubject[];error:boolean}|null>(null)
 const refresh=useCallback(()=>setRevision(x=>x+1),[])
 useEffect(()=>{if(!owner)return;let active=true;loadTeacherSubjects(createClient(),owner).then(rows=>{if(active)setState({owner,rows,error:false})}).catch(()=>{if(active)setState({owner,rows:[],error:true})});return()=>{active=false}},[owner,revision])
 useEffect(()=>{window.addEventListener('educhat:teacher-subjects-changed',refresh);return()=>window.removeEventListener('educhat:teacher-subjects-changed',refresh)},[refresh])
 const current=state?.owner===owner?state:null
 return {rows:current?.rows??[],loading:!current,error:current?.error??false,refresh}
}
