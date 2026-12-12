/** Presentation only: use the browser's resolved timezone; never shift stored ISO timestamps. */
export function browserTimeZone() { return Intl.DateTimeFormat().resolvedOptions().timeZone; }
export function messageTime(value: string, timeZone?: string) { return new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',timeZone}).format(new Date(value)); }
export function messageDate(value: string, timeZone?: string) { return new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',timeZone}).format(new Date(value)); }
export function dayKey(value: string, timeZone?: string) { return new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone}).format(new Date(value)); }
export function sameMessageGroup(previous: {sender_id:string;created_at:string}|undefined, next:{sender_id:string;created_at:string}) {
  return !!previous && previous.sender_id===next.sender_id && dayKey(previous.created_at)===dayKey(next.created_at) && Date.parse(next.created_at)-Date.parse(previous.created_at)<=300000;
}
