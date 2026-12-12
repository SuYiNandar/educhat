'use client';
import Link from 'next/link';
import {useState} from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import Modal from '@/components/ui/Modal';
import {participant,filterInbox,type InboxRow,type MessageRole} from '@/lib/messaging/data';
import {formatRelativeTime} from '@/lib/utils';
export default function ConversationInbox({rows,role,owner,selected,loading,error,retry}:{rows:InboxRow[];role:MessageRole;owner:string;selected?:string;loading:boolean;error:boolean;retry:()=>void}) {
  const [query,setQuery]=useState(''),[unread,setUnread]=useState(false),[details,setDetails]=useState<InboxRow|null>(null);
  const visible=filterInbox(rows,role,query,unread),unknown=rows.some(r=>r.unread_count===null||r.previewUnavailable);
  return <div className="flex h-full min-h-0 min-w-0 flex-col bg-panel" data-message-inbox>
    <div className="shrink-0 space-y-4 border-b border-border p-4">
      <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{role==='teacher'?'Student inbox':'Teacher messages'}</h2><button onClick={retry} aria-label="Refresh inbox" className="min-h-11 rounded-control px-2 text-xs text-text-light hover:bg-surface-dark">Refresh</button></div>
      <Input id={`${role}-conversation-search`} name="conversationSearch" label="Search conversations" type="search" autoComplete="off" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, subject or message"/>
      <div className="flex gap-2" role="group" aria-label="Conversation filters"><Button size="md" variant={!unread?'primary':'ghost'} aria-pressed={!unread} onClick={()=>setUnread(false)}>All</Button><Button size="md" variant={unread?'primary':'ghost'} aria-pressed={unread} onClick={()=>setUnread(true)}>Unread</Button></div>
    </div>
    {error&&<div role="alert" className="shrink-0 border-b border-border p-4 text-sm text-danger">Inbox could not refresh. Existing conversations may be out of date. <button onClick={retry} className="rounded underline">Try again</button></div>}
    {unknown&&<p role="status" className="shrink-0 px-4 py-2 text-xs text-text-light">Some previews or unread counts are unavailable. Refresh to retry.</p>}
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {loading?<div className="p-8"><Spinner/></div>:visible.length===0?<div className="p-6 text-sm text-text-light"><p className="font-medium text-text">{error?'Inbox unavailable':query?'No matching conversations':unread?'No unread conversations':'No conversations yet'}</p><p className="mt-2">{query?'Try a participant name, subject or different search.':unread?'Choose All to see your saved conversations.':role==='student'?'Choose a subject and use the teacher contact action to start a conversation.':'Student conversations will appear here when they contact you.'}</p>{(query||unread)&&<button className="mt-4 rounded text-primary underline" onClick={()=>{setQuery('');setUnread(false)}}>Clear filters</button>}</div>:<ul aria-label="Conversation list" className="p-2">{visible.map(row=>{
        const person=participant(row,role),active=row.id===selected;
        return <li key={row.id} className="relative mb-1"><Link href={`/${role}/messages/${row.id}`} aria-current={active?'page':undefined} data-conversation-link={row.id} className={`block min-w-0 rounded-card border p-3 pr-14 ${active?'border-border bg-primary-soft':'border-transparent hover:bg-surface'}`}>
          <div className="flex min-w-0 items-start justify-between gap-2"><p data-participant-name className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]">{person?.full_name||'Participant unavailable'}</p>{row.unread_count!==null&&row.unread_count>0&&<span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground" aria-label={`${row.unread_count} unread messages`}>{row.unread_count}</span>}</div>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-light [overflow-wrap:anywhere]">{row.subject?.name||'Subject unavailable'}</p>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-light [overflow-wrap:anywhere]">{row.previewUnavailable?'Preview unavailable':row.last_message?`${row.last_message.sender_id===owner?'You: ':''}${row.last_message.content}`:'No messages yet'}</p>
          {row.last_message&&<time className="mt-2 block text-xs text-text-light" dateTime={row.last_message.created_at}>{formatRelativeTime(row.last_message.created_at)}</time>}
        </Link><button type="button" onClick={()=>setDetails(row)} aria-label={`View full details for ${person?.full_name||'participant'}`} className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-control text-text-light hover:bg-surface-dark hover:text-text"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></svg></button></li>
      })}</ul>}
    </div>
    <Modal isOpen={details!==null} onClose={()=>setDetails(null)} title="Participant and subject">
      <dl className="space-y-4 text-sm leading-relaxed [overflow-wrap:anywhere]">
        <div><dt className="font-medium text-text-light">Participant</dt><dd className="mt-1">{details?participant(details,role)?.full_name||'Participant unavailable':''}</dd></div>
        <div><dt className="font-medium text-text-light">Subject</dt><dd className="mt-1">{details?.subject?.name||'Subject unavailable'}</dd></div>
      </dl>
    </Modal>
  </div>;
}
