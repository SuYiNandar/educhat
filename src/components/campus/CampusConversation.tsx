'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useUser } from '@/hooks/useUser'
import type { CampusPage, CampusSession, SourceAttribution } from '@/lib/campus/types'
import type { AiMessage } from '@/types'
import ChatThreadShell from '@/components/dashboard/ChatThreadShell'
import ChatComposer from '@/components/chat/ChatComposer'
import AiTranscript, { type Submission } from '@/components/chat/AiTranscript'
import Button from '@/components/ui/Button'
import { mergeMessages } from '@/lib/messages'
import { readDraft, saveDraft, readPending, rememberPending } from '@/lib/student/drafts'
export default function CampusConversation({ initial, enabled }: { initial: CampusSession; enabled: boolean }) {
  const { profile } = useUser()
  if (!profile) return <p role="status">Loading account…</p>
  if (profile.role !== 'student') return <p role="alert">Student access required.</p>
  return <CampusThread key={`${profile.id}:${initial.id}`} initial={initial} enabled={enabled} owner={profile.id}/>
}
function CampusThread({ initial, enabled, owner }: { initial: CampusSession; enabled: boolean; owner: string }) {
  const sessionId = initial.id
  const [messages, setMessages] = useState<AiMessage[]>([]), [sources, setSources] = useState<SourceAttribution[]>([]), [cursor, setCursor] = useState<string | null>(null), [input, setInput] = useState(() => readDraft(owner, sessionId)), [error, setError] = useState(''), [historyFailed, setHistoryFailed] = useState(false), [loading, setLoading] = useState(true), [sending, setSending] = useState(false), [more, setMore] = useState(false), [submission, setSubmission] = useState<Submission | null>(null)
  const active = useRef<{ active: boolean }>({ active: false }), lock = useRef(false), pending = useRef<{ id: string; message: string; sessionId: string } | null>(readPending(owner, sessionId))
  const [session, setSession] = useState(initial)
  async function page(before?: string) {
    const response = await fetch(`/api/campus/chat-sessions/${sessionId}/messages${before ? `?before=${encodeURIComponent(before)}` : ''}`, { cache: 'no-store' })
    const data = await response.json()
    if (!response.ok || data.session?.id !== sessionId || !Array.isArray(data.messages) || !Array.isArray(data.sources)) throw Error(data.error || 'History unavailable. Reload to retry.')
    return data as CampusPage
  }
  useEffect(() => {
    const life = { active: true }; active.current = life
    void page().then(data => { if (life.active) { setMessages(data.messages); setSources(data.sources); setCursor(data.nextCursor); setSession(data.session) } }).catch(() => { if (life.active) { setHistoryFailed(true); setError('Conversation could not load. Reload to retry.') } }).finally(() => { if (life.active) setLoading(false) })
    return () => { life.active = false }
    // page depends only on this fixed session; owner change cancels its results.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, owner])
  async function older() {
    if (!cursor || more) return
    const life = active.current
    setMore(true); setError('')
    try { const data = await page(cursor); if (life.active) { setMessages(prev => mergeMessages(data.messages, prev)); setSources(prev => [...new Map([...data.sources, ...prev].map(s => [s.messageId, s])).values()]); setCursor(data.nextCursor) } }
    catch { if (life.active) setError('Older messages could not load. Retry loading earlier messages.') }
    finally { if (life.active) setMore(false) }
  }
  function draft(value: string) { setInput(value); if (owner) saveDraft(owner, sessionId, value) }
  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!owner || !input.trim() || lock.current || !enabled || loading || historyFailed) return
    const text = input.trim(), scopeOwner = owner, life = active.current
    if (!pending.current || pending.current.message !== text || pending.current.sessionId !== sessionId) pending.current = { id: crypto.randomUUID(), message: text, sessionId }
    rememberPending(owner, sessionId, pending.current); lock.current = true; setSending(true); setError(''); setInput(''); setSubmission({ sessionId, message: text, failed: false })
    try {
      const response = await fetch('/api/campus/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, requestId: pending.current.id, message: text }) })
      const data = await response.json()
      if (!life.active) return
      if (!response.ok || data.scope !== 'campus' || data.userMessage?.session_id !== sessionId || data.assistantMessage?.session_id !== sessionId || !Array.isArray(data.sources)) throw Error(data.error || 'Response could not be saved. Retry the same message.')
      setMessages(prev => mergeMessages(prev, [data.userMessage, data.assistantMessage])); setSources(prev => [...new Map([...prev, ...data.sources].map(s => [s.messageId, s])).values()]); setSubmission(null); pending.current = null; rememberPending(scopeOwner, sessionId, null); saveDraft(scopeOwner, sessionId, ''); window.dispatchEvent(new Event('educhat:history-changed'))
    } catch (e) { if (life.active) { setInput(text); saveDraft(scopeOwner, sessionId, text); setSubmission({ sessionId, message: text, failed: true }); setError(e instanceof Error ? e.message : 'Response unavailable.') } }
    finally { if (life.active) { lock.current = false; setSending(false) } }
  }
  function source(id: string) {
    const s = sources.find(s => s.messageId === id)
    return s && <aside aria-label="FAQ source" className="mt-2 min-w-0 rounded-control border border-border p-3 text-xs text-text-light [overflow-wrap:anywhere]"><p className="font-medium">{s.answerKind === 'insufficient_information' ? 'Selected FAQ reference' : 'FAQ source'}: {s.title}</p><p>{s.categoryName} · stored answer: {s.answerLanguage}{s.answerLanguage !== session.requestedLanguage ? ` (requested ${session.requestedLanguage} unavailable)` : ''}</p><p>FAQ #{s.entryId}. Undated guidance; capture time is not publication time.</p></aside>
  }
  if (historyFailed) return <div role="alert" className="rounded-card border border-border p-5"><p>{error}</p><Button variant="outline" onClick={() => window.location.reload()}>Retry loading conversation</Button><Link href="/student/ai-chats" className="ml-4 text-primary underline">Back to history</Link></div>
  return <ChatThreadShell><header className="min-w-0 shrink-0 border-b border-border bg-panel px-4 py-3"><Link href="/student/campus-assistant" className="inline-flex min-h-11 items-center text-sm text-primary underline">Choose another FAQ or language</Link><h2 className="truncate font-semibold" title={session.title}>{session.title === 'New Chat' ? 'Campus FAQ conversation' : session.title}</h2><p className="text-xs text-text-light">FAQ #{session.faqEntryId} · requested language: {session.requestedLanguage}</p></header>
    {loading ? <p role="status" className="p-4">Loading conversation…</p> : <>{cursor && <Button variant="outline" loading={more} onClick={() => { void older() }}>Load earlier messages</Button>}<AiTranscript messages={messages} campusTitle={sources[0]?.title || `Selected FAQ #${session.faqEntryId}`} submission={submission} onSuggestion={draft} renderSource={source}/></>}
    {enabled && !loading && !messages.length && !error && <Button variant="outline" onClick={() => draft('Explain the selected FAQ.')}>Explain this FAQ</Button>}
    {enabled ? <ChatComposer variant="ai" value={input} onChange={draft} onSubmit={send} pending={sending || loading} placeholder="Ask about this FAQ…" pendingLabel="Awaiting saved response…" error={error}/> : <p role="status" className="p-4">Explanations are disabled. This saved conversation remains readable.</p>}
  </ChatThreadShell>
}
