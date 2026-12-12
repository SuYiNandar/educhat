export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message) }
}
export const isUuid = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const limit = 32768
  if (Number(request.headers.get('content-length')) > limit) throw new ApiError(413, 'TOO_LARGE', 'Request is too large')
  if (!request.headers.get('content-type')?.includes('application/json')) throw new ApiError(415, 'CONTENT_TYPE', 'JSON is required')
  const reader = request.body?.getReader()
  if (!reader) throw new ApiError(400, 'INVALID_INPUT', 'JSON body is required')
  let size = 0
  const chunks: Uint8Array[] = []
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) { await reader.cancel(); throw new ApiError(413, 'TOO_LARGE', 'Request is too large') }
      chunks.push(value)
    }
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error()
    return body as Record<string, unknown>
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(400, 'INVALID_INPUT', 'Invalid JSON body')
  }
}
export function validateChat(body: Record<string, unknown>) {
  if (!isUuid(body.sessionId) || !isUuid(body.requestId) || typeof body.message !== 'string' || !body.message.trim() || body.message.length > 4000) throw new ApiError(400, 'INVALID_INPUT', 'Valid sessionId, requestId and a message of 1–4000 characters are required')
  return { sessionId: body.sessionId, requestId: body.requestId, message: body.message.trim() }
}
export function chronologicalHistory<T extends { role: string; content: string }>(newestFirst: T[]) {
  return [...newestFirst].reverse().map(m => ({ role: m.role === 'user' ? 'user' as const : 'model' as const, content: m.content }))
}
