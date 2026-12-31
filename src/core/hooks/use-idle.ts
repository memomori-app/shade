import { useEffect, useState } from 'react'

export function useIdle(ms: number): boolean {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    let timer = 0
    function wake() {
      clearTimeout(timer)
      setIdle(false)
      timer = window.setTimeout(() => setIdle(true), ms)
    }
    wake()
    document.addEventListener('pointermove', wake, { passive: true })
    document.addEventListener('pointerdown', wake, { passive: true })
    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointermove', wake)
      document.removeEventListener('pointerdown', wake)
    }
  }, [ms])

  return idle
}
