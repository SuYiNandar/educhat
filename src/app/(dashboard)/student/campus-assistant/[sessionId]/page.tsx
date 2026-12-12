import { notFound } from 'next/navigation'
import { campusIdentity, campusReady, campusEnabled, ownedCampus, sessionDto } from '@/lib/campus/server'
import { ApiError } from '@/lib/api/validation'
import CampusConversation from '@/components/campus/CampusConversation'
export default async function CampusConversationPage({ params }: { params: Promise<{ sessionId: string }> }) {
  if (!campusReady()) notFound()
  const { sessionId } = await params
  let session
  try {
    const { supabase, user } = await campusIdentity()
    session = await ownedCampus(supabase, user.id, sessionId)
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) notFound()
    throw error
  }
  return <CampusConversation initial={sessionDto(session)} enabled={campusEnabled()}/>
}
