import { NextResponse } from 'next/server'
import { getIdentity } from '@/lib/auth/authorization'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateAIResponse } from '@/lib/gemini'
import { ApiError, chronologicalHistory, readBody, validateChat } from '@/lib/api/validation'
import { apiError } from '@/lib/api/errors'

export async function POST(request: Request) {
  let failed: (() => Promise<void>) | undefined
  try {
    const { supabase, user, role } = await getIdentity()
    if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Unauthorized')
    if (role !== 'student') throw new ApiError(403, 'FORBIDDEN', 'Student access required')
    const { sessionId, requestId, message } = validateChat(await readBody(request))
    const admin = createAdminClient()
    const { data: session, error: sessionError } = await supabase.from('ai_chat_sessions')
      .select('id, subject_id').eq('id', sessionId).eq('student_id', user.id).single()
    // Legacy rows are subject-bound; campus rows have NULL subject_id by the scope CHECK.
    if (sessionError || !session || !session.subject_id) throw new ApiError(404, 'NOT_FOUND', 'Chat not found')
    const attemptId = crypto.randomUUID()
    const { data: claim, error: claimError } = await supabase.rpc('claim_ai_request', {
      p_request: requestId, p_session: sessionId, p_message: message, p_attempt: attemptId,
    })
    if (claimError || !claim) throw new ApiError(503, 'PERSISTENCE_UNAVAILABLE', 'Chat is temporarily unavailable')
    if (claim.state === 'complete') return NextResponse.json(claim.response)
    if (claim.state === 'limited') throw new ApiError(429, 'RATE_LIMITED', 'Usage limit reached. Please try later.')
    if (claim.state !== 'claimed') throw new ApiError(409, 'REQUEST_CONFLICT', 'A request is in progress or this request ID was already used')
    failed = async () => {
      const { error } = await admin.from('ai_chat_requests').update({ status: 'failed' }).eq('request_id', requestId).eq('attempt_id', attemptId).eq('status', 'pending')
      if (error) console.error('Chat request cleanup failed', { requestId })
    }
    const { data: subject, error: subjectError } = await supabase.from('subjects').select('id,name,description').eq('id', session.subject_id).single()
    const { data: info, error: infoError } = await supabase.from('subject_info').select('id,category,title,content').eq('subject_id', session.subject_id).order('id').limit(101)
    if (subjectError || infoError || !subject) throw new ApiError(503, 'CONTEXT_UNAVAILABLE', 'Subject information is unavailable')
    if ((info?.length ?? 0) > 100) throw new ApiError(422, 'CONTEXT_TOO_LARGE', 'Too much subject information. Contact your teacher.')
    const context = `Subject: ${subject.name}\nDescription: ${subject.description ?? ''}\n` + (info ?? []).map(i => `[${i.category}] ${i.title}: ${i.content}`).join('\n')
    if (context.length > 48000) throw new ApiError(422, 'CONTEXT_TOO_LARGE', 'Subject information exceeds the current assistant limit. Contact your teacher.')
    const { data: history, error: historyError } = await supabase.from('ai_messages').select('role,content').eq('session_id', sessionId)
      .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(20)
    if (historyError) throw new ApiError(503, 'HISTORY_UNAVAILABLE', 'Chat history is unavailable')
    let answer: { text: string; needsTeacher: boolean }
    try {
      answer = await generateAIResponse(context, chronologicalHistory(history ?? []), message)
    } catch {
      throw new ApiError(503, 'AI_UNAVAILABLE', 'The assistant is temporarily unavailable. Please retry.')
    }
    const { text, needsTeacher } = answer
    const { data: response, error: saveError } = await admin.rpc('finish_ai_request', {
      p_request: requestId, p_attempt: attemptId, p_text: text, p_needs_teacher: needsTeacher,
    })
    if (saveError || !response) throw new ApiError(503, 'SAVE_FAILED', 'Could not save the answer. Retry the same message.')
    return NextResponse.json(response)
  } catch (error) {
    if (failed) await failed().catch(() => console.error('Chat cleanup unavailable'))
    return apiError(error)
  }
}
