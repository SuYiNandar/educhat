'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import ChatThreadShell from '@/components/dashboard/ChatThreadShell'
import ChatComposer from '@/components/chat/ChatComposer'
import { mergeMessages } from '@/lib/messages'
import AiTranscript from '@/components/chat/AiTranscript'
import Modal from '@/components/ui/Modal'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { conversationTitle } from '@/lib/student/titles'
import { readDraft, saveDraft, readPending, rememberPending } from '@/lib/student/drafts'
import type { AiMessage, Subject } from '@/types'

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const { profile } = useUser()
  const sessionId = params.sessionId as string
  const sessionScope = useRef<{ active: boolean } | null>(null)

  const [messages, setMessages] = useState<AiMessage[]>([])
  const [subject, setSubject] = useState<Subject | null>(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [submission, setSubmission] = useState<{ sessionId: string; message: string; failed: boolean } | null>(null)
  const sendingNow = useRef(false)
  const [storedTitle, setStoredTitle] = useState('New Chat')
  const [loadError, setLoadError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const pending = useRef<{ id: string; message: string; sessionId: string } | null>(null)

  useEffect(() => {
    if (!profile?.id) return;
    const scope = { active: true };
    sessionScope.current = scope;
    const owner = profile.id;
    async function fetchSession() {
      setLoading(true); setLoadError(false); setMessages([]); setSubject(null);
      setSubmission(null); setError(''); setSending(false); sendingNow.current = false;
      pending.current = readPending(owner, sessionId); setInput(readDraft(owner, sessionId));
      try {
        const supabase = createClient();
        const result = await supabase.from('ai_chat_sessions').select('id,student_id,subject_id,title,subjects(*)').eq('id', sessionId).eq('student_id', owner).single();
        if (!result.error && result.data && result.data.student_id === owner && !result.data.subject_id) { router.replace(`/student/campus-assistant/${sessionId}`); return; }
        if (result.error || !result.data || result.data.student_id !== owner) throw Error('Unavailable');
        const history = await supabase.from('ai_messages').select('*').eq('session_id', sessionId).order('created_at', {ascending:true}).order('id', {ascending:true});
        if (history.error || !Array.isArray(history.data) || history.data.some(row => row.session_id !== sessionId)) throw Error('Unavailable');
        if (scope.active) {
          setSubject(result.data.subjects as unknown as Subject);
          setStoredTitle(result.data.title);
          setMessages(history.data as AiMessage[]);
        }
      } catch { if (scope.active) setLoadError(true); }
      finally { if (scope.active) setLoading(false); }
    }
    void fetchSession();
    return () => { scope.active = false; };
  }, [sessionId, profile?.id, router]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || sendingNow.current) return

    const scope = sessionScope.current
    const userMessage = input.trim()
    if (!pending.current || pending.current.message !== userMessage || pending.current.sessionId !== sessionId) pending.current = { id: crypto.randomUUID(), message: userMessage, sessionId }
    if (profile) rememberPending(profile.id, sessionId, pending.current)
    sendingNow.current = true
    setSubmission({ sessionId, message: userMessage, failed: false })
    setInput('')
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: userMessage, requestId: pending.current.id }),
      })
      const data = await res.json()
      if (scope && !scope.active) return
      if (!res.ok || !data.userMessage?.id || !data.assistantMessage?.id) throw new Error(data.error || 'Could not save answer')
      setMessages(prev => mergeMessages(prev, [data.userMessage, data.assistantMessage]))
      window.dispatchEvent(new Event('educhat:history-changed'))
      setInput('')
      pending.current = null
      if (profile) { saveDraft(profile.id, sessionId, ''); rememberPending(profile.id, sessionId, null) }
      setSubmission(null)
    } catch (err) {
      if (scope && !scope.active) return
      setSubmission({ sessionId, message: userMessage, failed: true })
      setInput(userMessage)
      if (profile) saveDraft(profile.id, sessionId, userMessage)
      setError(err instanceof Error ? err.message : 'Request failed. Submit again to retry.')
    }
    finally { if (!scope || scope.active) { sendingNow.current = false; setSending(false) } }
  }

  const deleteConversation = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/chat-sessions/${sessionId}`, {method:'DELETE',credentials:'same-origin'});
      if (!res.ok) throw Error('Delete unavailable');
      if (profile) { saveDraft(profile.id, sessionId, ''); rememberPending(profile.id, sessionId, null) };
      window.dispatchEvent(new Event('educhat:history-changed'));
      router.push('/student/ai-chats'); router.refresh();
    } finally { setDeleting(false); }
  };

  const handleChatWithTeacher = async (teacherId: string, subjectId: string) => {
    if (!profile) return
    const supabase = createClient()

    setError('')
    try {
      const find = () => supabase.from('conversations').select('id').eq('student_id', profile.id).eq('teacher_id', teacherId).eq('subject_id', subjectId).maybeSingle()
      const { data: existing, error: findError } = await find()
      if (findError) throw new Error()
      if (existing) { router.push(`/student/messages/${existing.id}`); return }
      const { data: created, error: createError } = await supabase.from('conversations').insert({ student_id: profile.id, teacher_id: teacherId, subject_id: subjectId }).select('id').single()
      if (createError?.code === '23505') {
        const { data: raced, error: retryError } = await find()
        if (retryError || !raced) throw new Error()
        router.push(`/student/messages/${raced.id}`)
      } else {
        if (createError || !created) throw new Error()
        router.push(`/student/messages/${created.id}`)
      }
    } catch { setError('Teacher conversation could not open. Please retry.') }

  }

  if (loading) {
    return (
      <div className="flex flex-1 min-h-[50dvh] items-center justify-center">
        <Spinner className="w-8 h-8" />
      </div>
    )
  }

  if (loadError || !subject) return <div role="alert" className="rounded-card border border-border bg-panel p-6"><h2 className="text-lg font-semibold">Conversation unavailable</h2><p className="mt-2 text-text-light">We could not load this conversation. Return to your history and try again.</p><Button variant="outline" className="mt-4" onClick={() => router.push('/student/ai-chats')}>Back to AI chats</Button></div>;
  const title = conversationTitle(storedTitle, subject.name, messages);
  const teacher = () => { void handleChatWithTeacher(subject.teacher_id, subject.id); };
  function changeDraft(value: string) { setInput(value); if (profile) saveDraft(profile.id, sessionId, value); }
  return (
    <ChatThreadShell>
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-panel px-4 py-3 sm:px-6">
        <button type="button" aria-label="Back to AI chats" onClick={() => router.push('/student/ai-chats')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-light hover:bg-surface-dark"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m15 18-6-6 6-6"/></svg></button>
        <div className="min-w-0 flex-1"><p className="truncate text-xs text-text-light">{subject.name}</p><h2 className="truncate text-sm font-semibold text-text" title={title}>{title}</h2></div>
        <button type="button" aria-label="View conversation details" onClick={() => setShowDetails(true)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-light hover:bg-surface-dark"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></svg></button>
        <button type="button" aria-label="Delete conversation" disabled={deleting || sending} onClick={() => setConfirmDelete(true)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-light hover:bg-danger-soft hover:text-danger disabled:opacity-50"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg></button>
      </header>
      <AiTranscript key={sessionId} messages={messages} subject={subject} submission={submission?.sessionId === sessionId ? submission : null} onTeacher={teacher} onSuggestion={text => { changeDraft(text); document.getElementById('ai-question')?.focus(); }}/>
      {error && <p role="alert" className="shrink-0 bg-panel px-4 py-2 text-sm text-danger sm:px-6">{error}</p>}
      <ChatComposer id="ai-question" variant="ai" value={input} onChange={changeDraft} onSubmit={sendMessage} pending={sending} pendingLabel="Generating reply…" label="Question" placeholder="Ask about this subject…" />
      <Modal isOpen={showDetails} onClose={() => setShowDetails(false)} title="Conversation details">
        <dl className="space-y-4 text-sm [overflow-wrap:anywhere]"><div><dt className="mb-1 font-medium text-text-light">Full title</dt><dd className="text-base text-text" dir="auto">{title}</dd></div><div><dt className="mb-1 font-medium text-text-light">Subject</dt><dd className="text-text" dir="auto">{subject.name}</dd></div></dl>
      </Modal>
      <ConfirmDialog isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={deleteConversation} title="Delete conversation" description="This permanently removes this conversation and its messages. You can cancel to keep it." confirmLabel="Delete conversation" destructive/>
    </ChatThreadShell>
  )
}
