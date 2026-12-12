'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {useParams,useRouter} from 'next/navigation';
import Link from 'next/link';
import {useUser} from '@/hooks/useUser';
import {useRealtimeMessages} from '@/hooks/useRealtimeMessages';
import {useMessagingInbox} from '@/hooks/useMessagingInbox';
import {createClient} from '@/lib/supabase/client';
import {conversationProjection,participant,sendDirectMessage,type MessageRole} from '@/lib/messaging/data';
import {readDraft,saveDraft,readPending,rememberPending,type PendingRequest} from '@/lib/student/drafts';
import {browserTimeZone} from '@/lib/messaging/time';
import type {Conversation,DirectMessage} from '@/types';
import ChatThreadShell from '@/components/dashboard/ChatThreadShell';
import ChatComposer from '@/components/chat/ChatComposer';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import {ErrorState} from '@/components/ui/State';
import ConversationInbox from './ConversationInbox';
import MessageTranscript from './MessageTranscript';
const noMessages:DirectMessage[]=[];
export default function MessagingWorkspace({role}:{role:MessageRole}) {
  const {profile}=useUser(),params=useParams<{conversationId?:string}>(),router=useRouter(),id=params.conversationId??'',owner=profile?.role===role?profile.id:undefined,key=`${owner}:${id}`,draftKey=`dm:${id}`;
  const inbox=useMessagingInbox(owner,role);
  const [metadata,setMetadata]=useState<{key:string;row:Conversation|null;loading:boolean;error:boolean}|null>(null),[revision,setRevision]=useState(0),[input,setInput]=useState(''),[sending,setSending]=useState(false),[error,setError]=useState(''),[details,setDetails]=useState(false);
  const scope=useRef<{active:boolean}|null>(null),busy=useRef(false),pending=useRef<PendingRequest|null>(null);
  useEffect(()=>{
    if(!owner||!id)return;
    const lifetime={active:true};scope.current=lifetime;
    async function load(){
      setMetadata({key,row:null,loading:true,error:false});setSending(false);busy.current=false;setError('');setDetails(false);setInput(readDraft(owner!,draftKey));pending.current=readPending(owner!,draftKey);
      try{const result=await createClient().from('conversations').select(conversationProjection).eq('id',id).eq(role==='student'?'student_id':'teacher_id',owner!).single();if(result.error||!result.data||result.data[role==='student'?'student_id':'teacher_id']!==owner)throw Error('Unavailable');if(lifetime.active)setMetadata({key,row:result.data as unknown as Conversation,loading:false,error:false})}
      catch{if(lifetime.active)setMetadata({key,row:null,loading:false,error:true})}
    }
    void load();return()=>{lifetime.active=false};
  },[owner,id,role,key,draftKey,revision]);
  const current=metadata?.key===key?metadata:null,conversation=current?.row??null;
  const stream=useRealtimeMessages(conversation?id:'',noMessages,conversation?owner??'':'');
  const person=conversation?participant(conversation,role):null;
  function changeDraft(value:string){setInput(value);if(owner&&id)saveDraft(owner,draftKey,value)}
  async function send(event:FormEvent){
    event.preventDefault();const content=input.trim(),lifetime=scope.current;
    if(!owner||!conversation||!id||!content||content.length>4000||busy.current||!lifetime?.active)return;
    if(!pending.current||pending.current.message!==content||pending.current.sessionId!==draftKey)pending.current={id:crypto.randomUUID(),message:content,sessionId:draftKey};
    rememberPending(owner,draftKey,pending.current);const request=pending.current;busy.current=true;setSending(true);setError('');
    try{
      const saved=await sendDirectMessage(createClient(),{id:request.id,conversation_id:id,sender_id:owner,content});
      if(!lifetime.active)return;
      stream.addMessage(saved);setInput('');saveDraft(owner,draftKey,'');rememberPending(owner,draftKey,null);pending.current=null;window.dispatchEvent(new Event('educhat:messages-changed'));
    }catch{if(lifetime.active)setError('Send not confirmed. Your draft is kept; submit again to retry.')}
    finally{if(lifetime.active){busy.current=false;setSending(false)}}
  }
  const index=!id;
  return <ChatThreadShell>
    <div data-messaging-layout className="grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <nav aria-label="Conversations" className={`${index?'block':'hidden xl:block'} min-h-0 min-w-0 overflow-hidden border-r border-border`}>
        <ConversationInbox rows={inbox.rows} role={role} owner={owner??''} selected={id} loading={inbox.loading} error={inbox.error} retry={inbox.retry}/>
      </nav>
      <section aria-label="Conversation" className={`${index?'hidden xl:flex':'flex'} min-h-0 min-w-0 flex-col bg-surface`}>
        {index?<div className="flex flex-1 flex-col items-center justify-center px-6 text-center"><h2 className="text-xl font-semibold">Choose a conversation</h2><p className="mt-3 max-w-sm text-sm leading-relaxed text-text-light">Keep subject questions and teacher support together. Choose a conversation from your inbox.</p>{role==='student'&&<Link href="/student" className="mt-5 rounded text-primary underline">Explore available subjects</Link>}</div>:!current||current.loading?<div className="p-10"><Spinner/></div>:current.error||!conversation?<div className="p-4"><ErrorState title="Conversation unavailable" description="We could not open this conversation. Return to your inbox or retry." onRetry={()=>setRevision(n=>n+1)}/><Link href={`/${role}/messages`} className="mt-4 inline-block rounded text-primary underline">Back to messages</Link></div>:<>
          <header className="flex shrink-0 items-center gap-3 border-b border-border bg-panel px-4 py-3">
            <button type="button" aria-label="Back to messages" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:bg-surface-dark xl:hidden" onClick={()=>router.push(`/${role}/messages`)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m15 18-6-6 6-6"/></svg></button>
            <div className="min-w-0 flex-1"><h2 className="line-clamp-2 text-base font-semibold [overflow-wrap:anywhere]">{person?.full_name||'Participant unavailable'}</h2><p className="mt-1 line-clamp-2 text-xs text-text-light [overflow-wrap:anywhere]">{conversation.subject?.name||'Subject unavailable'}</p></div>
            <button type="button" aria-label="View conversation details" onClick={()=>setDetails(true)} className="min-h-11 shrink-0 rounded-control px-3 text-xs text-text-light hover:bg-surface-dark">Details</button>
          </header>
          {stream.connectionError&&<p role="alert" className="shrink-0 px-4 py-2 text-sm text-danger">{stream.connectionError}</p>}
          {stream.loading?<div className="flex-1 p-8"><Spinner/></div>:stream.messages.length===0?<div className="flex-1 p-8 text-center text-sm text-text-light">{stream.connectionError?'Messages are unavailable. Reconnection will retry.':'No messages yet. Send a message to begin.'}</div>:<MessageTranscript key={key} messages={stream.messages} owner={owner!} otherName={person?.full_name||'Participant'}/>}
          {error&&<p role="alert" className="shrink-0 px-4 py-2 text-sm text-danger">{error}</p>}
          <ChatComposer id={`${role}-direct-message`} variant="ai" maxHeight={112} label="Message" placeholder="Write a message…" value={input} onChange={changeDraft} onSubmit={send} pending={sending} pendingLabel="Sending message…"/>
          <Modal isOpen={details} onClose={()=>setDetails(false)} title="Conversation details"><dl className="space-y-4 text-sm [overflow-wrap:anywhere]"><div><dt className="font-medium text-text-light">Participant</dt><dd dir="auto">{person?.full_name||'Participant unavailable'}</dd></div><div><dt className="font-medium text-text-light">Subject</dt><dd dir="auto">{conversation.subject?.name||'Subject unavailable'}</dd></div><div><dt className="font-medium text-text-light">Message timezone</dt><dd>{browserTimeZone()} — your browser&apos;s timezone</dd></div></dl></Modal>
        </>}
      </section>
    </div>
  </ChatThreadShell>;
}
