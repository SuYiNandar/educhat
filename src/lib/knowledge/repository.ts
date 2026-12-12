import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { KnowledgeDataset, Language, RepositoryResult } from './types'

const COLUMNS = { categories: 'category_id,category_name', entries: 'entry_id,category_id,title,answer_en,answer_th,answer_mm,related_office,status', keywords: 'keyword_id,entry_id,keyword_text,language_code' } as const
const integer = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0
const text = (v: unknown): v is string => typeof v === 'string' && !!v.trim()
export async function loadKnowledge(client: SupabaseClient): Promise<RepositoryResult> {
  try {
    // Request-scoped authenticated client; never construct a privileged client here.
    const identity = await client.auth.getUser()
    if (identity.error || !identity.data.user) return { status: 'unavailable', reason: 'unauthorized' }
    const profile = await client.from('profiles').select('role').eq('id', identity.data.user.id).single()
    if (profile.error || !['student', 'teacher'].includes(profile.data?.role)) return { status: 'unavailable', reason: 'unauthorized' }
    const [categories, entries] = await Promise.all([
      client.from('categories').select(COLUMNS.categories, { count: 'exact' }).order('category_id').limit(65),
      client.from('knowledge_entries').select(COLUMNS.entries, { count: 'exact' }).eq('status', 'active').order('entry_id').limit(257),
    ])
    if (categories.error || entries.error) return { status: 'unavailable', reason: 'database_failure' }
    if (!Array.isArray(categories.data) || !Array.isArray(entries.data)) return { status: 'unavailable', reason: 'malformed_data' }
    if (categories.count !== categories.data.length || entries.count !== entries.data.length || categories.data.length > 64 || entries.data.length > 256) return { status: 'unavailable', reason: 'dataset_limit' }
    const map = new Map<number, string>()
    for (const c of categories.data) {
      if (!integer(c.category_id) || !text(c.category_name) || map.has(c.category_id)) return { status: 'unavailable', reason: 'malformed_data' }
      map.set(c.category_id, c.category_name)
    }
    const dataset: KnowledgeDataset = { entries: [], keywords: [] }, ids = new Set<number>()
    for (const e of entries.data) {
      if (e.status !== 'active') continue // defense in depth, including null status
      if (!integer(e.entry_id) || ids.has(e.entry_id) || !integer(e.category_id) || !map.has(e.category_id) || !text(e.title)
        || ![e.answer_en, e.answer_th, e.answer_mm].every(v => v === null || typeof v === 'string')
        || ![e.answer_en, e.answer_th, e.answer_mm].some(text) || !(e.related_office === null || typeof e.related_office === 'string')) return { status: 'unavailable', reason: 'malformed_data' }
      ids.add(e.entry_id)
      dataset.entries.push({ entryId: e.entry_id, categoryId: e.category_id, categoryName: map.get(e.category_id)!, title: e.title,
        answers: { en: e.answer_en, th: e.answer_th, mm: e.answer_mm }, relatedOffice: e.related_office })
    }
    if (!ids.size) return { status: 'ready', dataset }
    const keywords = await client.from('keywords').select(COLUMNS.keywords, { count: 'exact' }).in('entry_id', [...ids]).order('keyword_id').limit(1025)
    if (keywords.error) return { status: 'unavailable', reason: 'database_failure' }
    if (!Array.isArray(keywords.data)) return { status: 'unavailable', reason: 'malformed_data' }
    if (keywords.count !== keywords.data.length || keywords.data.length > 1024) return { status: 'unavailable', reason: 'dataset_limit' }
    const keys = new Set<number>()
    for (const k of keywords.data) {
      if (!integer(k.keyword_id) || keys.has(k.keyword_id) || !ids.has(k.entry_id) || !text(k.keyword_text) || !['en', 'th', 'mm'].includes(k.language_code)) return { status: 'unavailable', reason: 'malformed_data' }
      keys.add(k.keyword_id); dataset.keywords.push({ keywordId: k.keyword_id, entryId: k.entry_id, text: k.keyword_text, language: k.language_code as Language })
    }
    return { status: 'ready', dataset }
  } catch { return { status: 'unavailable', reason: 'database_failure' } }
}
