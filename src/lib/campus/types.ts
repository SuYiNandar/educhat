import type { AiMessage } from '@/types'
import type { Language } from '@/lib/knowledge/types'
export interface CampusSession { id: string; scope: 'campus'; faqEntryId: number; requestedLanguage: Language; title: string; createdAt: string; updatedAt: string }
export interface SourceAttribution { messageId: string; entryId: number; title: string; categoryId: number; categoryName: string; answerLanguage: Language; relatedOffice: string | null; capturedAt: string; answerKind: 'grounded' | 'insufficient_information' }
export interface CampusPage { session: CampusSession; messages: AiMessage[]; sources: SourceAttribution[]; nextCursor: string | null }
