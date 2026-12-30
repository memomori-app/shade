import { useEffect, type RefObject } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

const EDGE_PX = 40
const TRAVEL_PX = 70
const DRIFT_PX = 80

export function useEdgeSwipe(
  ref: RefObject<HTMLElement | null>,
  onSwipe: (() => void) | undefined,
) {
  const latest = useLatest(onSwipe)
  const enabled = onSwipe !== undefined

  useEffect(() => {
    const node = ref.current
    if (!enabled || !node) return
    let start: Touch | null = null

    function begin(event: TouchEvent) {
      const [touch] = event.touches
      const left = node?.getBoundingClientRect().left ?? 0
      start =
        event.touches.length === 1 && touch && touch.clientX - left < EDGE_PX
          ? touch
          : null
    }

    function end(event: TouchEvent) {
      const [touch] = event.changedTouches
      if (!start || !touch) return
      const across = touch.clientX - start.clientX
      const down = Math.abs(touch.clientY - start.clientY)
      start = null
      if (across > TRAVEL_PX && down < DRIFT_PX) latest.current?.()
    }

    function cancel() {
      start = null
    }

    node.addEventListener('touchstart', begin, { passive: true })
    node.addEventListener('touchend', end, { passive: true })
    node.addEventListener('touchcancel', cancel, { passive: true })
    return () => {
      node.removeEventListener('touchstart', begin)
      node.removeEventListener('touchend', end)
      node.removeEventListener('touchcancel', cancel)
    }
  }, [ref, enabled, latest])
}
