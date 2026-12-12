import { NextResponse } from 'next/server'
import { campusIdentity, exactKeys, ownedCampus, selectedFaq } from '@/lib/campus/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateCampusResponse } from '@/lib/gemini'
import { ApiError, chronologicalHistory, readBody, validateChat } from '@/lib/api/validation'
import { apiError } from '@/lib/api/errors'
export async function POST(request: Request) {
  let failed: (() => Promise<void>) | undefined
  try {
    const { supabase, user } = await campusIdentity(true)
    const body = await readBody(request); exactKeys(body, ['sessionId', 'requestId', 'message'])
    const { sessionId, requestId, message } = validateChat(body)
    const session = await ownedCampus(supabase, user.id, sessionId)
    const attempt = crypto.randomUUID()
    const { data: claim, error } = await supabase.rpc('claim_ai_request', { p_request: requestId, p_session: sessionId, p_message: message, p_attempt: attempt })
    if (error || !claim) throw new ApiError(503, 'PERSISTENCE_UNAVAILABLE', 'Chat is temporarily unavailable.')
    if (claim.state === 'complete') return NextResponse.json(claim.response)
    if (claim.state === 'limited') throw new ApiError(429, 'RATE_LIMITED', 'Usage limit reached. Please try later.')
    if (claim.state !== 'claimed') throw new ApiError(409, 'REQUEST_CONFLICT', 'Request is in progress or the request ID was already used.')
    const admin = createAdminClient()
    failed = async () => { const r = await admin.from('ai_chat_requests').update({ status: 'failed' }).eq('request_id', requestId).eq('attempt_id', attempt).eq('status', 'pending'); if (r.error) throw Error('Cleanup unavailable') }
    const source = await selectedFaq(supabase, session.faq_entry_id, session.faq_language)
    if (JSON.stringify(source).length > 48000) throw new ApiError(422, 'CONTEXT_TOO_LARGE', 'FAQ exceeds the assistant context limit.')
    const history = await supabase.from('ai_messages').select('role,content').eq('session_id', sessionId).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(20)
    if (history.error) throw new ApiError(503, 'HISTORY_UNAVAILABLE', 'Conversation history is unavailable.')
    let answer: Awaited<ReturnType<typeof generateCampusResponse>>
    try { answer = await generateCampusResponse(source, chronologicalHistory(history.data ?? []), message) }
    catch { throw new ApiError(503, 'AI_UNAVAILABLE', 'The assistant is temporarily unavailable. Retry the same message.') }
    const saved = await admin.rpc('finish_campus_ai_request', { p_request: requestId, p_attempt: attempt, p_text: answer.text, p_source: source, p_answer_kind: answer.answerKind })
    if (saved.error || !saved.data) throw new ApiError(503, 'SAVE_FAILED', 'Could not save the response. Retry the same message.')
    return NextResponse.json(saved.data)
  } catch (error) {
    if (failed) { try { await failed() } catch { /* No diagnostics or student text in logs. */ } }
    return apiError(error)
  }
}
