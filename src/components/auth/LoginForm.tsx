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
export default function LoginForm(){
 const router=useRouter(),submitting=useRef(false)
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false),[fields,setFields]=useState({fullName:'',email:'',password:''})
 async function handleSubmit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(submitting.current)return
  const field=e.currentTarget.elements.namedItem('email') as HTMLInputElement,next=authFieldErrors({email,password,emailTypeMismatch:field.validity.typeMismatch});setFields(next);setError('');if(next.email||next.password){document.getElementById(next.email?'email':'password')?.focus();return}
  submitting.current=true;setLoading(true);let redirected=false
  try{const supabase=createClient(),{data,error:authError}=await supabase.auth.signInWithPassword({email,password});if(authError){setError(mapSupabaseAuthError(authError.message));return}
   if(data.user){const{data:profile,error:profileError}=await supabase.from('profiles').select('role').eq('id',data.user.id).single();if(profileError||!profile||(profile.role!=='student'&&profile.role!=='teacher')){setError('Account access is unavailable. Please contact support.');return}redirected=true;router.push(profile.role==='teacher'?'/teacher':'/student');router.refresh()}
   else setError('Unable to complete authentication. Please try again.')
  }catch{setError('Unable to connect. Please try again.')}
  finally{if(!redirected){submitting.current=false;setLoading(false)}}
 }
 return <form method="post" onSubmit={handleSubmit} noValidate aria-label="Sign in form" aria-busy={loading} className="space-y-6 rounded-dialog border border-border bg-panel p-5 sm:p-8">
  <header><p className="text-sm font-medium text-primary">Welcome back</p><h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to EduChat</h1><p className="mt-3 text-sm leading-relaxed text-text-light">Return to your student or teacher workspace.</p></header>
  {error&&<p role="alert" className="rounded-control border border-danger bg-danger-soft p-3 text-sm leading-relaxed text-danger">{error}</p>}
  <fieldset disabled={loading} className="min-w-0 space-y-5"><Input id="email" name="email" autoComplete="username" label="Email" type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required error={fields.email}/><PasswordField value={password} onChange={setPassword} disabled={loading} error={fields.password}/><Button type="submit" loading={loading} className="w-full">Sign In</Button></fieldset>
  {loading&&<p role="status" className="text-sm text-text-light">Signing in…</p>}
  <div className="flex flex-wrap gap-x-5 text-sm"><Link href="/forgot-password" className="inline-flex min-h-11 items-center text-primary underline">Forgot password?</Link><Link href="/resend-confirmation" className="inline-flex min-h-11 items-center text-primary underline">Resend confirmation</Link></div>
  <p className="text-sm leading-relaxed text-text-light">New to EduChat? <Link href="/register" className="inline-flex min-h-11 items-center rounded-control font-medium text-primary underline underline-offset-4">Create a student account</Link></p>
 </form>
}
