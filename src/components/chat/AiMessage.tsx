'use client';
import { useState } from 'react';
import type { AiMessage as Message } from '@/types';
import AiMarkdown from './AiMarkdown';
import Button from '@/components/ui/Button';
import ShellIcon from '@/components/dashboard/ShellIcon';
export default function AiMessage({ message, onTeacher, assistantLabel = 'Subject assistant' }: { message: Message; onTeacher?: () => void; assistantLabel?: string }) {
  const [copyState, setCopyState] = useState('');
  const assistant = message.role === 'assistant';
  async function copy() {
    try { await navigator.clipboard.writeText(message.content); setCopyState('Response copied.'); }
    catch { setCopyState('Could not copy. Select the response text to copy it.'); }
  }
  return <article aria-label={assistant ? 'EduChat response' : 'Your message'} data-message-id={message.id} className={assistant ? 'min-w-0 py-1' : 'ml-auto w-fit max-w-[92%] sm:max-w-[85%]'}>
    {assistant ? <>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-text"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary"><ShellIcon name="chat" className="h-4 w-4" /></span>EduChat<span className="font-normal text-text-light">{assistantLabel}</span></div>
      <AiMarkdown content={message.content} />
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <button type="button" onClick={copy} aria-label="Copy response" className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-xs text-text-light hover:bg-surface-dark"><svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></svg>Copy response</button>
        <time dateTime={message.created_at} className="text-xs text-text-light">{new Date(message.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time>
      </div>
      {copyState && <p role="status" className="text-xs text-text-light">{copyState}</p>}
      {message.needs_teacher && onTeacher && <div className="mt-3"><Button size="sm" className="min-h-11" variant="outline" onClick={onTeacher}>Chat with Teacher</Button></div>}
    </> : <><p className="sr-only">You</p><div className="rounded-2xl bg-surface-dark px-4 py-3 text-text"><p dir="auto" className="whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere]">{message.content}</p></div></>}
  </article>;
}
