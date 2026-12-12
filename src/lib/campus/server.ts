import 'server-only'
import { getIdentity } from '@/lib/auth/authorization'
import { ApiError, isUuid } from '@/lib/api/validation'
import { loadKnowledge } from '@/lib/knowledge/repository'
import type { Language } from '@/lib/knowledge/types'
import type { SupabaseClient } from '@supabase/supabase-js'
export const campusReady = () => process.env.CAMPUS_SCHEMA_READY === 'true'
export const campusEnabled = () => campusReady() && process.env.CAMPUS_ASSISTANT_ENABLED === 'true'
export async function campusIdentity(write = false) {
  const identity = await getIdentity()
  if (!identity.user) throw new ApiError(401, 'UNAUTHORIZED', 'Unauthorized')
  if (identity.role !== 'student') throw new ApiError(403, 'FORBIDDEN', 'Student access required')
  if (!(write ? campusEnabled() : campusReady())) throw new ApiError(503, 'CAMPUS_DISABLED', 'Campus Assistant is not available yet.')
  return { ...identity, user: identity.user }
}
export function exactKeys(body: Record<string, unknown>, keys: string[]) {
  if (Object.keys(body).length !== keys.length || keys.some(k => !(k in body))) throw new ApiError(400, 'INVALID_INPUT', 'Invalid request fields')
}
export const languages = ['en', 'th', 'mm'] as const
export async function selectedFaq(client: SupabaseClient, entryId: number, requested: Language) {
  const loaded = await loadKnowledge(client)
  if (loaded.status !== 'ready') throw new ApiError(503, 'CONTEXT_UNAVAILABLE', 'FAQ information is temporarily unavailable.')
  const entry = loaded.dataset.entries.find(e => e.entryId === entryId)
  if (!entry) throw new ApiError(404, 'NOT_FOUND', 'FAQ unavailable')
  const language = [requested, ...languages].find(l => entry.answers[l]?.trim())
  if (!language) throw new ApiError(404, 'NOT_FOUND', 'FAQ unavailable')
  return { entryId: entry.entryId, title: entry.title, categoryId: entry.categoryId, categoryName: entry.categoryName, answerLanguage: language, answer: entry.answers[language]!, relatedOffice: entry.relatedOffice }
}
export async function ownedCampus(client: SupabaseClient, owner: string, id: string) {
  if (!isUuid(id)) throw new ApiError(400, 'INVALID_INPUT', 'Valid session ID required')
  const result = await client.from('ai_chat_sessions').select('id,student_id,scope,subject_id,faq_entry_id,faq_language,title,created_at,updated_at').eq('id', id).eq('student_id', owner).single()
  const s = result.data
  if (result.error || !s || s.scope !== 'campus' || s.subject_id !== null || !Number.isSafeInteger(s.faq_entry_id) || !languages.includes(s.faq_language)) throw new ApiError(404, 'NOT_FOUND', 'Chat not found')
  return s as { id: string; student_id: string; scope: 'campus'; subject_id: null; faq_entry_id: number; faq_language: Language; title: string; created_at: string; updated_at: string }
}
export function sessionDto(s: Awaited<ReturnType<typeof ownedCampus>>) {
  return { id: s.id, scope: 'campus' as const, faqEntryId: s.faq_entry_id, requestedLanguage: s.faq_language, title: s.title, createdAt: s.created_at, updatedAt: s.updated_at }
}
export function beforeCursor(value: string | null): { createdAt: string; id: string } | null {
  if (!value) return null
  try {
    if (value.length > 256 || !/^[A-Za-z0-9_-]+$/.test(value)) throw Error()
    const c = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'))
    if (!c || Object.keys(c).length !== 2 || !isUuid(c.id) || typeof c.createdAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(c.createdAt) || !Number.isFinite(Date.parse(c.createdAt))) throw Error()
    return c
  } catch { throw new ApiError(400, 'INVALID_CURSOR', 'Invalid history cursor') }
}
