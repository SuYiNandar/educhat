'use client'
import {useState} from 'react'
import Input from '@/components/ui/Input'
export default function PasswordField({value,onChange,registration=false,disabled=false,error}:{value:string;onChange:(value:string)=>void;registration?:boolean;disabled?:boolean;error?:string}){
 const [show,setShow]=useState(false),revealed=show&&!disabled
 return <div className="relative"><Input id="password" name="password" label="Password" type={revealed?'text':'password'} autoComplete={registration?'new-password':'current-password'} value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} required minLength={registration?6:undefined} description={registration?'Use at least 6 characters.':undefined} error={error} className="pr-14"/><button type="button" aria-label={revealed?'Hide password':'Show password'} aria-controls="password" aria-pressed={revealed} disabled={disabled} onClick={()=>setShow(v=>!v)} className="absolute right-1 top-[1.625rem] flex h-11 w-11 items-center justify-center rounded-control text-text-light hover:text-text disabled:cursor-not-allowed"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{revealed&&<path d="m3 3 18 18"/>}</svg></button></div>
}
