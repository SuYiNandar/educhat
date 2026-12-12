export interface Profile {
  id: string
  email: string
  full_name: string
  role: 'student' | 'teacher'
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Subject {
  id: string
  teacher_id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
  teacher?: Pick<Profile, 'id' | 'full_name'>
}

export interface SubjectInfo {
  id: string
  subject_id: string
  title: string
  content: string
  category: 'exam' | 'room' | 'schedule' | 'announcement' | 'general'
  created_at: string
  updated_at: string
}

export interface AiChatSession {
  scope?: 'subject' | 'campus'
  faq_entry_id?: number | null
  faq_language?: 'en' | 'th' | 'mm' | null
  id: string
  student_id: string
  subject_id: string | null
  title: string
  created_at: string
  updated_at: string
  subject?: Pick<Subject, 'name'>
}

export interface AiMessage {
  id: string
  session_id: string
  role: 'user' | 'assistant'
  content: string
  needs_teacher: boolean
  created_at: string
}

export interface Conversation {
  id: string
  student_id: string
  teacher_id: string
  subject_id: string | null
  created_at: string
  updated_at: string
  student?: Pick<Profile, 'id' | 'full_name'>
  teacher?: Pick<Profile, 'id' | 'full_name'>
  subject?: Pick<Subject, 'name'>
  unread_count?: number
  last_message?: Pick<DirectMessage, 'content' | 'created_at' | 'sender_id'> | null
}

export interface DirectMessage {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  is_read: boolean
  created_at: string
  sender?: Profile
}
