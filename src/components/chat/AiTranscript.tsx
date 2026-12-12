'use client';
import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AiMessage as Message, Subject } from '@/types';
import AiMessage from './AiMessage';
import Button from '@/components/ui/Button';
export interface Submission { sessionId: string; message: string; failed: boolean }
export default function AiTranscript({ messages, subject, submission, onTeacher, onSuggestion, campusTitle, renderSource }: {
  messages: Message[]; subject?: Subject; campusTitle?: string; renderSource?: (id: string) => ReactNode; submission: Submission | null;
  onTeacher?: () => void; onSuggestion: (text: string) => void;
}) {
  const scroll = useRef<HTMLDivElement>(null), bottom = useRef<HTMLDivElement>(null), follow = useRef(true);
  const [away, setAway] = useState(false);
  useLayoutEffect(() => {
    if (follow.current) bottom.current?.scrollIntoView({ block: 'end', behavior: 'instant' });
  }, [messages, submission]);
  useEffect(() => {
    const list = scroll.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      if (follow.current) list.scrollTop = list.scrollHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);
  function latest() { follow.current = true; setAway(false); bottom.current?.scrollIntoView({block:'end',behavior:'instant'}); }
  return <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
    <div ref={scroll} data-ai-scroll role="region" aria-label="AI conversation transcript" tabIndex={0} className="focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2 min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6" onScroll={() => {
      const list = scroll.current!;
      follow.current = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
      setAway(!follow.current);
    }}>
      <div className="mx-auto w-full min-w-0 max-w-[52rem] py-8 sm:py-10" data-ai-reading-column>
        {messages.length === 0 && !submission && campusTitle && <section className="py-8" aria-label="Selected FAQ conversation"><h2 className="text-xl font-semibold [overflow-wrap:anywhere]">{campusTitle}</h2><p className="mt-3 text-text-light">Ask for an explanation or a follow-up about this selected FAQ. General guidance may not establish current dates or missing facts.</p></section>}
        {messages.length === 0 && !submission && subject && <section className="py-5 sm:py-12" aria-label="Start a subject conversation">
          <p className="mb-3 text-sm font-medium text-primary">Your subject workspace</p>
          <h2 className="text-2xl font-semibold leading-snug tracking-tight text-text sm:text-3xl [overflow-wrap:anywhere]">Explore {subject.name}</h2>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-text-light">Ask about your teacher&apos;s materials in English, Thai or Myanmar. EduChat uses this subject&apos;s information; it is not a campus-wide assistant.</p>
          <div className="mt-7 grid min-w-0 gap-3 sm:grid-cols-2">
            {[`What information is available for ${subject.name}?`, `Summarize the teacher-provided information for ${subject.name}.`].map(question => <button key={question} onClick={() => onSuggestion(question.slice(0,4000))} className="min-w-0 rounded-card border border-border bg-panel p-4 text-left text-sm leading-relaxed text-text hover:border-input-border [overflow-wrap:anywhere]">{question}</button>)}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-text-light">Need clarification from a person? Use Teacher messages or <button className="rounded text-primary underline underline-offset-4" onClick={onTeacher}>contact this subject&apos;s teacher</button>. Teacher replies are not immediate or guaranteed.</p>
        </section>}
        <div className="space-y-5 sm:space-y-6" role="list" aria-label="Conversation messages">
          {messages.map(message => <div role="listitem" key={message.id}><AiMessage message={message} onTeacher={onTeacher} assistantLabel={campusTitle ? 'Campus FAQ assistant' : undefined}/>{renderSource?.(message.id)}</div>)}
          {submission && <div role="listitem" data-pending-message className="ml-auto w-fit max-w-[92%] sm:max-w-[85%]">
            <div className="rounded-2xl bg-surface-dark px-4 py-3 text-text"><p className="sr-only">You — not confirmed saved</p><p dir="auto" className="whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere]">{submission.message}</p><p className="mt-2 text-xs text-text-light">{submission.failed ? 'Not confirmed saved. Retry the same message below.' : 'Awaiting saved response…'}</p></div>
          </div>}
        </div>
        <div ref={bottom} className="h-2"/>
      </div>
    </div>
    {away && <div className="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center"><Button variant="secondary" size="sm" onClick={latest} className="pointer-events-auto min-h-11 shadow-sm">Jump to latest</Button></div>}
  </div>;
}
