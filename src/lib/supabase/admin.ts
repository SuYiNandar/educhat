import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { ApiError } from '@/lib/api/validation'
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) throw new ApiError(503, 'CHAT_UNAVAILABLE', 'Chat is temporarily unavailable')
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
