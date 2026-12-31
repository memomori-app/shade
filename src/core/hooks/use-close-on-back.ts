import { useEffect, useState } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

type CloseWatcher = EventTarget & { destroy: () => void }

declare global {
  interface Window {
    CloseWatcher?: new () => CloseWatcher
  }
}

export function useCloseOnBack(open: boolean, onClose: () => void) {
  const latestOnClose = useLatest(onClose)
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!open || !window.CloseWatcher || !/android/i.test(navigator.userAgent))
      return
    const watcher = new window.CloseWatcher()
    watcher.addEventListener('close', () => {
      latestOnClose.current()
      setRound((count) => count + 1)
    })
    return () => watcher.destroy()
  }, [open, round, latestOnClose])
}
