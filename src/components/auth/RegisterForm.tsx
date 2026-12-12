'use client'
import {useRef,useState,type FormEvent} from 'react'
import {useRouter} from 'next/navigation'
import Link from 'next/link'
import {createClient} from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PasswordField from './PasswordField'
import {mapSupabaseAuthError} from '@/lib/authErrors'
import {authFieldErrors} from '@/lib/ui/auth-form'
export default function RegisterForm(){
 const router=useRouter(),submitting=useRef(false)
 const [fullName,setFullName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[info,setInfo]=useState(''),[loading,setLoading]=useState(false),[fields,setFields]=useState({fullName:'',email:'',password:''})
 async function handleSubmit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(submitting.current)return
  const field=e.currentTarget.elements.namedItem('email') as HTMLInputElement,next=authFieldErrors({email,password,fullName,emailTypeMismatch:field.validity.typeMismatch,registration:true});setFields(next);setError('');setInfo('');if(next.fullName||next.email||next.password){document.getElementById(next.fullName?'fullName':next.email?'email':'password')?.focus();return}
  submitting.current=true;setLoading(true);let redirected=false
  try{const supabase=createClient(),origin=typeof window!=='undefined'?window.location.origin:'';const{data,error:authError}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:origin?`${origin}/auth/callback`:undefined,data:{full_name:fullName,role:'student'}}});if(authError){setError(mapSupabaseAuthError(authError.message));return}
   if(data.session&&data.user){redirected=true;router.push('/student');router.refresh();return}
   if(data.user&&!data.session){setInfo('Check your email and confirm your account, then sign in here.');return}
   setError('Unable to complete registration. Please try again.')
  }catch{setError('Unable to connect. Please try again.')}
  finally{if(!redirected){submitting.current=false;setLoading(false)}}
 }
 return <form method="post" onSubmit={handleSubmit} noValidate aria-label="Student registration form" aria-busy={loading} className="space-y-6 rounded-dialog border border-border bg-panel p-5 sm:p-8">
  <header><p className="text-sm font-medium text-primary">Start with your subjects</p><h1 className="mt-2 text-2xl font-semibold tracking-tight">Create a student account</h1><p className="mt-3 text-sm leading-relaxed text-text-light">Explore available subjects, ask questions and connect with your teachers.</p></header>
  {error&&<p role="alert" className="rounded-control border border-danger bg-danger-soft p-3 text-sm leading-relaxed text-danger">{error}</p>}
  {info&&<p role="status" className="rounded-control border border-success bg-success-soft p-3 text-sm leading-relaxed text-success">{info}</p>}
  {info&&<Link href="/resend-confirmation" className="inline-flex min-h-11 items-center text-sm text-primary underline">Resend confirmation email</Link>}
  <fieldset disabled={loading} className="min-w-0 space-y-5"><Input id="fullName" name="fullName" autoComplete="name" label="Full Name" type="text" placeholder="Your full name" value={fullName} onChange={e=>setFullName(e.target.value)} required error={fields.fullName}/><Input id="email" name="email" autoComplete="username" label="Email" type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required error={fields.email}/><PasswordField registration value={password} onChange={setPassword} disabled={loading} error={fields.password}/><Button type="submit" loading={loading} className="w-full">Create Account</Button></fieldset>
  {loading&&<p role="status" className="text-sm text-text-light">Creating your account…</p>}
  <p className="text-sm leading-relaxed text-text-light">Already have an account? <Link href="/login" className="inline-flex min-h-11 items-center rounded-control font-medium text-primary underline underline-offset-4">Sign In</Link></p>
 </form>
}
