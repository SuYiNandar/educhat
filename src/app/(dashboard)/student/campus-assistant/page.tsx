import { notFound } from 'next/navigation'
import { campusIdentity, campusReady, campusEnabled } from '@/lib/campus/server'
import { loadKnowledge } from '@/lib/knowledge/repository'
import CampusPicker from '@/components/campus/CampusPicker'
export default async function CampusAssistantPage() {
  if (!campusReady()) notFound()
  let loaded
  try {
    const { supabase } = await campusIdentity()
    loaded = await loadKnowledge(supabase)
  } catch { /* Render an explicit error outside the data-read boundary. */ }
  if (!loaded || loaded.status !== 'ready') return <p role="alert">Campus FAQs could not load. Please reload to retry.</p>
  return <CampusPicker entries={loaded.dataset.entries} enabled={campusEnabled()}/>
}
