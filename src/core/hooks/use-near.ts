import { useEffect, useState } from 'react'

/** Whether an element is on screen or close to it. */
export function useNear(el: Element | null): boolean {
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => setNear(entries.at(-1)!.isIntersecting),
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [el])

  return near
}
