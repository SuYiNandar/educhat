import { NextResponse } from 'next/server'
import { getIdentity } from '@/lib/auth/authorization'
import { ApiError, isUuid } from '@/lib/api/validation'
import { apiError } from '@/lib/api/errors'
export async function DELETE(_request: Request, context: { params: Promise<{ sessionId: string }> }) {
  try {
    const { supabase, user, role } = await getIdentity()
    if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Unauthorized')
    if (role !== 'student') throw new ApiError(403, 'FORBIDDEN', 'Student access required')
    const { sessionId } = await context.params
    if (!isUuid(sessionId)) throw new ApiError(400, 'INVALID_INPUT', 'Valid sessionId required')
    const { data, error } = await supabase.from('ai_chat_sessions').delete().eq('id', sessionId).eq('student_id', user.id).select('id')
    if (error) throw new ApiError(503, 'DELETE_FAILED', 'Could not delete chat')
    if (!data?.length) throw new ApiError(404, 'NOT_FOUND', 'Chat not found')
    return NextResponse.json({ ok: true })
  } catch (error) { return apiError(error) }
}
