import { useCallback, useEffect, useRef, useState } from 'react'
import { notifyToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export const COPIED_MS = 2000
export const COPY_FAILED_MESSAGE = "Couldn't copy"

export function useCopyToClipboard() {
  const timeoutRef = useRef<number | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const copy = useCallback(async (text: string) => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API unavailable')
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => setCopied(false), COPIED_MS)
      return true
    } catch {
      setCopied(false)
      notifyToast({ message: COPY_FAILED_MESSAGE, danger: true })
      return false
    }
  }, [])

  return { copied, copy }
}
