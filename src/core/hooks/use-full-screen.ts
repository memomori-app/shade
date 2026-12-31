import { useEffect } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function useFullScreen(onLeave: () => void) {
  const latestOnLeave = useLatest(onLeave)

  useEffect(() => {
    const root = document.documentElement
    if (!root.requestFullscreen || document.fullscreenElement) return
    let entered = false
    let left = false

    const exit = () => void document.exitFullscreen().catch(() => {})

    function onChange() {
      if (document.fullscreenElement === root) entered = true
      else if (entered && !document.fullscreenElement) latestOnLeave.current()
    }

    document.addEventListener('fullscreenchange', onChange)
    queueMicrotask(() => {
      if (left) return
      root.requestFullscreen({ navigationUI: 'hide' }).then(
        () => {
          if (left) exit()
        },
        () => {},
      )
    })

    return () => {
      left = true
      document.removeEventListener('fullscreenchange', onChange)
      if (entered && document.fullscreenElement === root) exit()
    }
  }, [latestOnLeave])
}
