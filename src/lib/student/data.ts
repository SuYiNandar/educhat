import type { createClient } from "@/lib/supabase/client";
import type { AiChatSession, AiMessage, Subject } from "@/types";
import { conversationTitle, needsDerivedTitle } from "@/lib/student/titles";
type Client = ReturnType<typeof createClient>;
export const HISTORY_PAGE_SIZE = 20;
export const PREVIEW_CONCURRENCY = 4;
export type Preview = {
  previewState: "ready" | "error";
  last_message: Pick<
    AiMessage,
    "id" | "role" | "content" | "created_at"
  > | null;
};
export type HistoryRow = AiChatSession & Preview & { display_title?: string };
export interface HistoryCursor {
  updated_at: string;
  id: string;
}
export async function loadSubjects(client: Client): Promise<Subject[]> {
  const result = await client
    .from("subjects")
    .select(
      "id,teacher_id,name,description,created_at,updated_at,teacher:profiles!subjects_teacher_id_fkey(id,full_name)",
    )
    .order("name")
    .order("id");
  if (result.error || !Array.isArray(result.data))
    throw Error("SUBJECTS_UNAVAILABLE");
  return result.data as unknown as Subject[];
}
export function filterSubjects(subjects: Subject[], query: string) {
  const q = query.normalize("NFC").trim().toLocaleLowerCase();
  return subjects.filter((subject) =>
    [subject.name, subject.description, subject.teacher?.full_name].some(
      (value) => value?.normalize("NFC").toLocaleLowerCase().includes(q),
    ),
  );
}
export async function loadPreview(
  client: Client,
  sessionId: string,
): Promise<Preview> {
  try {
    const result = await client
      .from("ai_messages")
      .select("id,role,content,created_at")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .retry(false);
    if (result.error || !Array.isArray(result.data))
      throw Error("PREVIEW_UNAVAILABLE");
    return { previewState: "ready", last_message: result.data[0] ?? null };
  } catch {
    return { previewState: "error", last_message: null };
  }
}
export async function mapLimited<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  if (!Number.isInteger(limit) || limit < 1) throw Error("INVALID_CONCURRENCY");
  const output: R[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        output[index] = await fn(items[index]);
      }
    }),
  );
  return output;
}
/** Additional title reads only for blank/default/greeting titles: at most 12 user messages. */
export async function loadDisplayTitle(client: Client, session: Pick<AiChatSession, 'id' | 'title' | 'subject' | 'scope'>) {
  if (!needsDerivedTitle(session.title)) return session.title;
  try {
    const result = await client.from('ai_messages').select('content').eq('session_id', session.id).eq('role','user').order('created_at',{ascending:true}).order('id',{ascending:true}).limit(12).retry(false);
    if (result.error || !Array.isArray(result.data)) throw Error('Title unavailable');
    return conversationTitle(session.title, session.scope === 'campus' ? 'Campus Assistant' : session.subject?.name, result.data.map(m => ({role:'user',content:m.content})));
  } catch { return conversationTitle(session.title, session.scope === 'campus' ? 'Campus Assistant' : session.subject?.name, []); }
}
export async function loadHistory(
  client: Client,
  studentId: string,
  cursor?: HistoryCursor | null,
) {
  let query = client
    .from("ai_chat_sessions")
    .select(
      "*,subject:subjects(name)",
    )
    .eq("student_id", studentId)
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false });
  if (cursor) {
    if (
      !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(
        cursor.id,
      ) ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(
        cursor.updated_at,
      ) ||
      !Number.isFinite(Date.parse(cursor.updated_at))
    )
      throw Error("HISTORY_UNAVAILABLE");
    // Keep PostgreSQL microsecond precision; Date.toISOString would lose rows.
    const timestamp = cursor.updated_at;
    query = query.or(
      `updated_at.lt.${timestamp},and(updated_at.eq.${timestamp},id.lt.${cursor.id})`,
    );
  }
  const result = await query.limit(HISTORY_PAGE_SIZE + 1);
  if (
    result.error ||
    !Array.isArray(result.data) ||
    result.data.some((row) => row.student_id !== studentId)
  )
    throw Error("HISTORY_UNAVAILABLE");
  const sessions = result.data.slice(
    0,
    HISTORY_PAGE_SIZE,
  ) as unknown as AiChatSession[];
  const rows = await mapLimited(
    sessions,
    PREVIEW_CONCURRENCY,
    async (session) => ({
      ...session,
      ...(await loadPreview(client, session.id)),
      display_title: await loadDisplayTitle(client, session),
    }),
  );
  const last = sessions.at(-1);
  return {
    rows,
    next:
      result.data.length > HISTORY_PAGE_SIZE && last
        ? { id: last.id, updated_at: last.updated_at }
        : null,
  };
}
