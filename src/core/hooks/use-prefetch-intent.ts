import { useRef } from 'react'

const HOVER_DELAY_MS = 100

export type PrefetchIntentHandlers = {
  onPointerDown: () => void
  onPointerEnter: () => void
  onPointerLeave: () => void
}

export function usePrefetchIntent(
  prefetch: (() => void) | undefined,
): PrefetchIntentHandlers {
  const timer = useRef<number | null>(null)

  const cancel = () => {
    if (timer.current === null) return
    window.clearTimeout(timer.current)
    timer.current = null
  }

  return {
    onPointerDown: () => {
      cancel()
      prefetch?.()
    },
    onPointerEnter: () => {
      cancel()
      if (!prefetch) return
      timer.current = window.setTimeout(() => {
        timer.current = null
        prefetch()
      }, HOVER_DELAY_MS)
    },
    onPointerLeave: cancel,
  }
}
