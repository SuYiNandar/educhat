'use client'
import { useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { KnowledgeEntry, Language } from '@/lib/knowledge/types'
import Button from '@/components/ui/Button'
import AiMarkdown from '@/components/chat/AiMarkdown'
const names = { en: 'English', th: 'ภาษาไทย', mm: 'မြန်မာ' }
export default function CampusPicker({ entries, enabled }: { entries: KnowledgeEntry[]; enabled: boolean }) {
  const id = useId(), router = useRouter(), lock = useRef(false), creation = useRef<{ key: string; id: string } | null>(null)
  const [category, setCategory] = useState(''), [entryId, setEntryId] = useState(''), [language, setLanguage] = useState<Language>('en'), [pending, setPending] = useState(false), [error, setError] = useState('')
  const categories = [...new Map(entries.map(e => [e.categoryId, e.categoryName])).entries()]
  const visible = entries.filter(e => !category || e.categoryId === Number(category)), entry = entries.find(e => e.entryId === Number(entryId))
  const actual = entry && ([language, 'en', 'th', 'mm'] as Language[]).find(l => entry.answers[l]?.trim())
  function reset() { creation.current = null; setError('') }
  async function start() {
    if (!entry || lock.current) return
    lock.current = true; setPending(true); setError('')
    const key = `${entry.entryId}:${language}`
    if (creation.current?.key !== key) creation.current = { key, id: crypto.randomUUID() }
    try {
      const response = await fetch('/api/campus/chat-sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: creation.current.id, entryId: entry.entryId, language }) })
      const data = await response.json()
      if (!response.ok || data.id !== creation.current.id) throw Error(data.error || 'Conversation unavailable. Retry the same selection.')
      window.dispatchEvent(new Event('educhat:history-changed')); router.push(`/student/campus-assistant/${data.id}`)
    } catch (e) { setError(e instanceof Error ? e.message : 'Conversation unavailable.') }
    finally { lock.current = false; setPending(false) }
  }
  return <div className="space-y-6 pb-6"><header><h2 className="text-2xl font-semibold">Campus Assistant</h2><p className="mt-2 text-text-light">Choose a FAQ to read its stored answer. Explanations stay within that selected topic.</p></header>
    <div className="grid min-w-0 gap-4 sm:grid-cols-3">
      <div className="min-w-0"><label htmlFor={`${id}-category`} className="block text-sm font-medium">Category</label><select id={`${id}-category`} name="category" disabled={pending} value={category} onChange={e => { setCategory(e.target.value); setEntryId(''); reset() }} className="mt-2 min-h-11 w-full min-w-0 rounded-control border border-input-border bg-panel p-2"><option value="">All categories</option>{categories.map(([key, title]) => <option key={key} value={key}>{title}</option>)}</select></div>
      <div className="min-w-0"><label htmlFor={`${id}-faq`} className="block text-sm font-medium">FAQ</label><select id={`${id}-faq`} name="faq" value={entryId} disabled={pending} onChange={e => { setEntryId(e.target.value); reset() }} className="mt-2 min-h-11 w-full min-w-0 rounded-control border border-input-border bg-panel p-2"><option value="">Select a FAQ</option>{visible.map(e => <option key={e.entryId} value={e.entryId}>{e.title}</option>)}</select></div>
      <div className="min-w-0"><label htmlFor={`${id}-language`} className="block text-sm font-medium">Answer language</label><select id={`${id}-language`} name="language" disabled={pending} value={language} onChange={e => { setLanguage(e.target.value as Language); reset() }} className="mt-2 min-h-11 w-full rounded-control border border-input-border bg-panel p-2">{Object.entries(names).map(([key, title]) => <option key={key} value={key}>{title}</option>)}</select></div>
    </div>
    {entries.length === 0 && <p role="status">No active FAQs are available.</p>}
    {entry && actual && <section aria-label="Stored FAQ answer" className="min-w-0 rounded-card border border-border bg-panel p-4 sm:p-6"><h3 className="text-xl font-semibold [overflow-wrap:anywhere]">{entry.title}</h3><p className="my-3 text-sm text-text-light">{entry.categoryName} · {names[actual]}{actual !== language ? ` — requested ${names[language]} unavailable; showing stored ${names[actual]}.` : ''}</p><AiMarkdown content={entry.answers[actual]!}/><p className="mt-4 text-xs text-text-light">Stored FAQ #{entry.entryId}. Undated general guidance; current notices, schedules and fees are not independently verified.</p>{enabled ? <Button className="mt-5" loading={pending} onClick={() => { void start() }}>Ask about this FAQ</Button> : <p className="mt-4 text-sm text-text-light">AI explanations are currently disabled. Saved conversations remain available.</p>}</section>}
    {error && <p role="alert" className="text-danger">{error}</p>}
  </div>
}
