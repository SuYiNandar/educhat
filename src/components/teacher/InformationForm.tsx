'use client'
import {useRef,useState,type FormEvent} from 'react'
import {categories,informationErrors} from '@/lib/teacher/data'
import {createClient} from '@/lib/supabase/client'
import type {SubjectInfo} from '@/types'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import {useToast} from '@/components/ui/Toast'
export default function InformationForm({open,onClose,subjectId,editing,canManage,onSaved}:{open:boolean;onClose:()=>void;subjectId:string;editing:SubjectInfo|null;canManage:boolean;onSaved:()=>void}){
 const [title,setTitle]=useState(editing?.title??''),[content,setContent]=useState(editing?.content??''),[category,setCategory]=useState(editing?.category??'general'),[saving,setSaving]=useState(false),[error,setError]=useState(''),[errors,setErrors]=useState({title:'',content:''}),busy=useRef(false),notify=useToast()
 async function save(e:FormEvent){e.preventDefault();if(busy.current||!canManage)return;const next=informationErrors(title,content);setErrors(next);setError('');if(next.title||next.content){document.getElementById(next.title?'infoTitle':'infoContent')?.focus();return}busy.current=true;setSaving(true)
  try{const db=createClient(),fields={title:title.trim(),content:content.trim(),category};const r=editing?await db.from('subject_info').update({...fields,updated_at:new Date().toISOString()}).eq('id',editing.id).eq('subject_id',subjectId).select('id').single():await db.from('subject_info').insert({...fields,subject_id:subjectId}).select('id').single();if(r.error||!r.data)throw Error('SAVE_FAILED');if(!editing){setTitle('');setContent('');setCategory('general')}onClose();onSaved();notify(editing?'Information updated.':'Information added.');window.dispatchEvent(new Event('educhat:teacher-subjects-changed'))}
  catch{setError('Could not save this information. Your text is preserved; please retry.')}
  finally{busy.current=false;setSaving(false)}
 }
 return <Modal isOpen={open&&canManage} onClose={onClose} dismissible={!saving} title={editing?'Edit Information':'Add Information'} description="Use the existing subject categories. Title and content are required."><form noValidate onSubmit={save} aria-busy={saving} className="space-y-5">
  {error&&<p role="alert" className="text-sm text-danger">{error}</p>}
  <fieldset disabled={saving} className="min-w-0 space-y-5">
   <Input id="infoTitle" label="Title" description="Required. Give students a clear, specific heading." autoComplete="off" required value={title} onChange={e=>setTitle(e.target.value)} error={errors.title}/>
   <div className="space-y-1.5"><label htmlFor="infoCategory" className="block text-sm font-medium">Category</label><select id="infoCategory" name="category" value={category} onChange={e=>setCategory(e.target.value as SubjectInfo['category'])} className="min-h-11 w-full rounded-control border border-input-border bg-panel px-3 text-base text-text sm:text-sm">{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
   <Textarea id="infoContent" label="Content" description="Required. Include the details students need. Plain text only." rows={6} required value={content} onChange={e=>setContent(e.target.value)} error={errors.content}/>
   <div className="flex flex-wrap justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" loading={saving}>{editing?'Save Changes':'Add Info'}</Button></div>
  </fieldset>
 </form></Modal>
}
