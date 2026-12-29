import { useEffect } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function useSearchShortcut(
  matches: (event: KeyboardEvent) => boolean,
  onOpen: () => void,
) {
  const isShortcut = useLatest(matches)
  const handler = useLatest(onOpen)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!isShortcut.current(event)) return
      event.preventDefault()
      if (document.querySelector('[role="dialog"]')) return
      handler.current()
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [isShortcut, handler])
}
