import { NextResponse } from 'next/server'
import { getIdentity } from '@/lib/auth/authorization'
import { ApiError, isUuid, readBody } from '@/lib/api/validation'
import { apiError } from '@/lib/api/errors'
export async function POST(request: Request) {
  try {
    const { supabase, user, role } = await getIdentity()
    if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Unauthorized')
    if (role !== 'student') throw new ApiError(403, 'FORBIDDEN', 'Student access required')
    const { subjectId } = await readBody(request)
    if (!isUuid(subjectId)) throw new ApiError(400, 'INVALID_INPUT', 'Valid subjectId required')
    const { data, error } = await supabase.from('ai_chat_sessions').insert({ student_id: user.id, subject_id: subjectId }).select('id,student_id,subject_id,title,created_at,updated_at').single()
    if (error || !data) throw new ApiError(400, 'CREATE_FAILED', 'Could not create chat')
    return NextResponse.json(data, { status: 201 })
  } catch (error) { return apiError(error) }
}
