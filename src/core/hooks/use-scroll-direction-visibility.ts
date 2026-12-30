import { useEffect, useRef, useState } from 'react'

const THRESHOLD_PX = 8

export function useScrollDirectionVisibility(pinned = false) {
  const [visible, setVisible] = useState(true)
  const lastTops = useRef(new WeakMap<object, number>())

  useEffect(() => {
    if (pinned) return
    function handleScroll(e: Event) {
      const target = e.target as object | null
      if (!target) return
      const el =
        target instanceof Document
          ? target.scrollingElement
          : (target as Element)
      if (!el) return

      const scrollTop = el.scrollTop
      if (el.scrollHeight <= el.clientHeight || scrollTop <= 0) {
        lastTops.current.set(target, scrollTop)
        setVisible(true)
        return
      }
      const last = lastTops.current.get(target) ?? 0
      const delta = scrollTop - last
      if (Math.abs(delta) >= THRESHOLD_PX) {
        lastTops.current.set(target, scrollTop)
        setVisible(delta < 0)
      }
    }

    const opts = { capture: true, passive: true } as const
    window.addEventListener('scroll', handleScroll, opts)
    return () => window.removeEventListener('scroll', handleScroll, opts)
  }, [pinned])

  return visible || pinned
}
