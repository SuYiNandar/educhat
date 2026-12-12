export type Language = 'en' | 'th' | 'mm'
export interface KnowledgeEntry {
  entryId: number; title: string; categoryId: number; categoryName: string
  answers: Record<Language, string | null>; relatedOffice: string | null
}
export interface Keyword { keywordId: number; entryId: number; text: string; language: Language }
export interface KnowledgeDataset { entries: KnowledgeEntry[]; keywords: Keyword[] }
export type RepositoryResult = { status: 'ready'; dataset: KnowledgeDataset } | {
  status: 'unavailable'; reason: 'unauthorized' | 'database_failure' | 'malformed_data' | 'dataset_limit'
}
