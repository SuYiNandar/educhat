import type { createClient } from '@/lib/supabase/client';
import type { Conversation, DirectMessage } from '@/types';
import { mapLimited } from '@/lib/student/data';
type Client = ReturnType<typeof createClient>;
export type InboxRow = Omit<Conversation,'unread_count'> & { unread_count: number | null; previewUnavailable: boolean };
export type MessageRole = 'student' | 'teacher';
export const conversationProjection = 'id,student_id,teacher_id,subject_id,created_at,updated_at,teacher:profiles!conversations_teacher_id_fkey(id,full_name),student:profiles!conversations_student_id_fkey(id,full_name),subject:subjects(name)';
export function participant(row: Pick<Conversation,'teacher'|'student'>, role: MessageRole) { return role === 'student' ? row.teacher : row.student; }
export function filterInbox(rows: InboxRow[], role: MessageRole, query: string, unread: boolean) {
  const q = query.normalize('NFC').trim().toLocaleLowerCase();
  return rows.filter(row => (!unread || (row.unread_count !== null && row.unread_count > 0)) && (!q || [participant(row,role)?.full_name,row.subject?.name,row.last_message?.content].some(text=>text?.normalize('NFC').toLocaleLowerCase().includes(q))));
}
export async function loadInbox(client: Client, owner: string, role: MessageRole): Promise<InboxRow[]> {
  const conversations: Conversation[] = [];
  for (let offset=0;;offset+=500) {
    const result = await client.from('conversations').select(conversationProjection).eq(role==='student'?'student_id':'teacher_id',owner).order('updated_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+499).retry(false);
    if (result.error || !Array.isArray(result.data) || result.data.some(row => row[role==='student'?'student_id':'teacher_id']!==owner)) throw Error('INBOX_UNAVAILABLE');
    conversations.push(...result.data as unknown as Conversation[]);
    if (result.data.length < 500) break;
  }
  return mapLimited(conversations,4,async row=>{
    const preview = await client.from('direct_messages').select('content,created_at,sender_id').eq('conversation_id',row.id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).retry(false);
    const count = await client.from('direct_messages').select('id',{count:'exact',head:true}).eq('conversation_id',row.id).eq('is_read',false).neq('sender_id',owner).retry(false);
    return {...row,last_message:preview.error?null:preview.data?.[0]??null,previewUnavailable:!!preview.error || !Array.isArray(preview.data),unread_count:count.error?null:count.count};
  });
}
export async function sendDirectMessage(client: Client, row: Pick<DirectMessage,'id'|'conversation_id'|'sender_id'|'content'>): Promise<DirectMessage> {
  const result = await client.from('direct_messages').insert(row).select().single();
  if (!result.error && result.data && result.data.id===row.id && result.data.conversation_id===row.conversation_id && result.data.sender_id===row.sender_id && result.data.content===row.content) return result.data as DirectMessage;
  // An acknowledgment can be lost after commit. Read exactly the original ID; never send a new ID automatically.
  const saved = await client.from('direct_messages').select('*').eq('id',row.id).eq('conversation_id',row.conversation_id).single();
  if (saved.error || !saved.data || saved.data.sender_id!==row.sender_id || saved.data.content!==row.content) throw Error('SEND_UNCONFIRMED');
  return saved.data as DirectMessage;
}

/** Publish unread changes only after an acknowledged update changed rows.
 * Empty read acknowledgments must not fan out inbox/recents refreshes. */
export async function acknowledgeReadMessages(client: Client, conversationId: string, owner: string): Promise<boolean> {
  const result = await client.from('direct_messages').update({is_read:true}).eq('conversation_id',conversationId).neq('sender_id',owner).eq('is_read',false).select('id');
  if (result.error || !Array.isArray(result.data)) throw Error('READ_STATUS_UNAVAILABLE');
  return result.data.length > 0;
}
