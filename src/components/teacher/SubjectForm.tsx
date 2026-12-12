'use client'
import {useRef,useState,type FormEvent} from 'react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import {useToast} from '@/components/ui/Toast'
import {createClient} from '@/lib/supabase/client'
export default function SubjectForm({open,onClose,owner}:{open:boolean;onClose:()=>void;owner:string}){
 const [name,setName]=useState(''),[description,setDescription]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState(''),[nameError,setNameError]=useState(''),busy=useRef(false),notify=useToast()
 async function submit(e:FormEvent){e.preventDefault();if(busy.current)return;setError('');if(!name.trim()){setNameError('Enter a subject name.');document.getElementById('subjectName')?.focus();return}setNameError('');busy.current=true;setSaving(true)
  try{const r=await createClient().from('subjects').insert({teacher_id:owner,name:name.trim(),description:description.trim()||null}).select('id').single();if(r.error||!r.data)throw Error('SAVE_FAILED');setName('');setDescription('');onClose();notify('Subject created.');window.dispatchEvent(new Event('educhat:teacher-subjects-changed'))}
  catch{setError('Could not create the subject. Check whether this name already exists, then retry.')}
  finally{busy.current=false;setSaving(false)}
 }
 return <Modal isOpen={open} onClose={onClose} dismissible={!saving} title="Add New Subject" description="Create a subject, then add the information students can ask about.">
  <form onSubmit={submit} noValidate aria-busy={saving} className="space-y-5">
   {error&&<p role="alert" className="text-sm text-danger">{error}</p>}
   <fieldset disabled={saving} className="min-w-0 space-y-5">
    <Input id="subjectName" label="Subject Name" description="Required. Use the name students recognize." autoComplete="off" value={name} onChange={e=>setName(e.target.value)} required error={nameError}/>
    <Textarea id="subjectDesc" label="Description (optional)" description="A short introduction to the subject." value={description} onChange={e=>setDescription(e.target.value)} rows={3}/>
    <div className="flex flex-wrap justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" loading={saving}>Create Subject</Button></div>
   </fieldset>
  </form>
 </Modal>
}
