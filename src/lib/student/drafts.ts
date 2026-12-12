// Memory only: no private message drafts in localStorage, cookies, logs or URLs.
const drafts = new Map<string, string>();
export function readDraft(owner: string, session: string) { return drafts.get(`${owner}:${session}`) ?? ''; }
export function saveDraft(owner: string, session: string, value: string) {
  const key = `${owner}:${session}`;
  if (!value) drafts.delete(key);
  else { drafts.delete(key); drafts.set(key, value.slice(0,4000)); }
  if (drafts.size > 50) drafts.delete(drafts.keys().next().value!);
}

export interface PendingRequest { id: string; message: string; sessionId: string }
const requests = new Map<string, PendingRequest>();
export function readPending(owner: string, session: string) { return requests.get(`${owner}:${session}`) ?? null; }
export function rememberPending(owner: string, session: string, request: PendingRequest | null) {
  const key = `${owner}:${session}`;
  if (!request) requests.delete(key);
  else { requests.delete(key); requests.set(key, request); }
  if (requests.size > 50) requests.delete(requests.keys().next().value!);
}
