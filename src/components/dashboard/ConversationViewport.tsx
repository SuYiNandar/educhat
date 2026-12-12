'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Constrain only conversation workspaces. VisualViewport covers keyboards on
 * browsers that resize the visual viewport rather than the layout viewport. */
export default function ConversationViewport({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const viewport = window.visualViewport
    const element = ref.current
    if (!enabled || !viewport || !element) return
    const update = () => {
      // Do not fight the user's pinch zoom or change the page's zoom policy.
      if (viewport.scale === 1) element.style.setProperty('--conversation-height', `${viewport.height}px`)
      else element.style.removeProperty('--conversation-height')
    }
    update()
    viewport.addEventListener('resize', update)
    return () => { viewport.removeEventListener('resize', update); element.style.removeProperty('--conversation-height') }
  }, [enabled])
  return <div ref={ref} className={cn('flex min-w-0 bg-surface', enabled ? 'h-[var(--conversation-height,100dvh)] min-h-0' : 'min-h-dvh min-h-[100dvh]')}>{children}</div>
}
