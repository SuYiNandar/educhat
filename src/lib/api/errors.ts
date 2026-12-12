import { NextResponse } from 'next/server'
import { ApiError } from './validation'
export function apiError(error: unknown) {
  if (error instanceof ApiError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.status })
  return NextResponse.json({ error: 'Unable to complete the request. Please retry.', code: 'INTERNAL_ERROR' }, { status: 500 })
}
