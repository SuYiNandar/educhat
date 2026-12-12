'use client';
import {useLayoutEffect,useRef,useState} from 'react';
import type {DirectMessage} from '@/types';
import {dayKey,messageDate,messageTime,sameMessageGroup,browserTimeZone} from '@/lib/messaging/time';
export default function MessageTranscript({messages,owner,otherName}:{messages:DirectMessage[];owner:string;otherName:string}) {
  const scroll=useRef<HTMLDivElement>(null),bottom=useRef<HTMLDivElement>(null),follow=useRef(true),[away,setAway]=useState(false);
  useLayoutEffect(()=>{if(follow.current)bottom.current?.scrollIntoView({block:'end',behavior:'instant'})},[messages]);
  return <div className="relative flex min-h-0 flex-1 flex-col">
    <div ref={scroll} data-dm-scroll role="region" aria-label="Direct message transcript" tabIndex={0} className="focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2 min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6" onScroll={()=>{const e=scroll.current!;follow.current=e.scrollHeight-e.scrollTop-e.clientHeight<80;setAway(!follow.current)}}>
      <ol aria-label="Messages" className="mx-auto w-full min-w-0 max-w-[48rem]">
        {messages.map((row,i)=>{const previous=messages[i-1],newDate=!previous||dayKey(previous.created_at)!==dayKey(row.created_at),grouped=sameMessageGroup(previous,row),outgoing=row.sender_id===owner;
          return <li key={row.id} className={grouped?'mt-1':'mt-4'}>
            {newDate&&<div className="mb-5 flex items-center gap-3 text-xs text-text-light"><span className="h-px flex-1 bg-border"/><time dateTime={row.created_at} data-date-separator>{messageDate(row.created_at)}</time><span className="h-px flex-1 bg-border"/></div>}
            <article aria-label={`Message from ${outgoing?'you':otherName}`} data-direct-message-id={row.id} data-message-grouped={grouped} className={`w-fit min-w-0 max-w-[92%] sm:max-w-[85%] ${outgoing?'ml-auto':''}`}>
              {!grouped&&<p title={outgoing?'You':otherName} data-sender-label className={`mb-1 line-clamp-1 text-xs font-medium leading-relaxed text-text-light [overflow-wrap:anywhere] ${outgoing?'text-right':''}`}>{outgoing?'You':otherName}</p>}
              <div className={`rounded-2xl px-4 py-2.5 ${outgoing?'rounded-br-md bg-primary text-primary-foreground':'rounded-bl-md border border-border bg-panel text-text'}`}>
                <p dir="auto" className="whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere]">{row.content}</p>
                <time dateTime={row.created_at} title={`${messageDate(row.created_at)} ${messageTime(row.created_at)} (${browserTimeZone()})`} className={`mt-1 block text-right text-xs ${outgoing?'text-primary-foreground':'text-text-light'}`}>{messageTime(row.created_at)}</time>
              </div>
            </article>
          </li>
        })}
      </ol><div ref={bottom} className="h-2"/>
    </div>
    {away&&<div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center"><button className="pointer-events-auto min-h-11 rounded-control border border-border bg-panel px-4 text-sm shadow-sm" onClick={()=>{follow.current=true;setAway(false);bottom.current?.scrollIntoView({block:'end',behavior:'instant'})}}>Jump to latest</button></div>}
  </div>;
}
