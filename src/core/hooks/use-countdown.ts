import { useEffect, useRef } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function useCountdown(
  duration: number,
  paused: boolean,
  onEnd: () => void,
) {
  const remaining = useRef(duration)
  const end = useLatest(onEnd)

  useEffect(() => {
    if (paused || !Number.isFinite(remaining.current)) return
    const startedAt = Date.now()
    const timer = setTimeout(() => end.current(), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - startedAt
    }
  }, [paused, end])
}
