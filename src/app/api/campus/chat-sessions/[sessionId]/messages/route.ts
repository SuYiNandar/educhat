import { NextResponse } from 'next/server'
import { beforeCursor, campusIdentity, ownedCampus, sessionDto } from '@/lib/campus/server'
import { ApiError } from '@/lib/api/validation'
import { apiError } from '@/lib/api/errors'
export async function GET(request: Request, context: { params: Promise<{ sessionId: string }> }) {
  try {
    const { supabase, user } = await campusIdentity()
    const { sessionId } = await context.params
    const session = await ownedCampus(supabase, user.id, sessionId)
    const cursor = beforeCursor(new URL(request.url).searchParams.get('before'))
    let query = supabase.from('ai_messages').select('id,session_id,role,content,needs_teacher,created_at').eq('session_id', sessionId).order('created_at', { ascending: false }).order('id', { ascending: false })
    if (cursor) query = query.or(`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`)
    const result = await query.limit(51)
    if (result.error || !Array.isArray(result.data)) throw new ApiError(503, 'HISTORY_UNAVAILABLE', 'Conversation unavailable.')
    const rows = result.data.slice(0, 50), last = rows.at(-1), ids = rows.filter(m => m.role === 'assistant').map(m => m.id)
    const refs = ids.length ? await supabase.from('ai_message_sources').select('message_id,entry_id,title,category_id,category_name,answer_language,related_office,captured_at,answer_kind').in('message_id', ids) : { data: [], error: null }
    if (refs.error) throw new ApiError(503, 'HISTORY_UNAVAILABLE', 'Source information unavailable.')
    const sources = (refs.data ?? []).map(s => ({ messageId: s.message_id, entryId: s.entry_id, title: s.title, categoryId: s.category_id, categoryName: s.category_name, answerLanguage: s.answer_language, relatedOffice: s.related_office, capturedAt: s.captured_at, answerKind: s.answer_kind }))
    return NextResponse.json({ session: sessionDto(session), messages: rows.reverse(), sources, nextCursor: result.data.length > 50 && last ? Buffer.from(JSON.stringify({ createdAt: last.created_at, id: last.id })).toString('base64url') : null }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) { return apiError(error) }
}
