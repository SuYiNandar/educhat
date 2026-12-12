import { NextResponse } from 'next/server'
import { campusIdentity, exactKeys, languages, selectedFaq, sessionDto } from '@/lib/campus/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { ApiError, isUuid, readBody } from '@/lib/api/validation'
import { apiError } from '@/lib/api/errors'
import type { Language } from '@/lib/knowledge/types'
export async function POST(request: Request) {
  try {
    const { supabase, user } = await campusIdentity(true)
    const body = await readBody(request); exactKeys(body, ['sessionId', 'entryId', 'language'])
    if (!isUuid(body.sessionId) || !Number.isSafeInteger(body.entryId) || Number(body.entryId) <= 0 || Number(body.entryId) > 2147483647 || !languages.includes(body.language as Language)) throw new ApiError(400, 'INVALID_INPUT', 'Select a valid FAQ and language.')
    await selectedFaq(supabase, Number(body.entryId), body.language as Language)
    const { data, error } = await createAdminClient().rpc('create_campus_ai_session', { p_student: user.id, p_id: body.sessionId, p_entry: body.entryId, p_language: body.language })
    if (error || !data) {
      if (error?.message === 'session conflict') throw new ApiError(409, 'REQUEST_CONFLICT', 'Session ID already used.')
      throw new ApiError(503, 'PERSISTENCE_UNAVAILABLE', 'Could not create conversation. Retry the same selection.')
    }
    return NextResponse.json(sessionDto(data))
  } catch (error) { return apiError(error) }
}
