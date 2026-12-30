import { useSyncExternalStore } from 'react'
import { formatDate } from '@memomori-app/shade/core/utils/format'

const TICK_MS = 30_000

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(listener: () => void) {
  listeners.add(listener)
  timer ??= setInterval(() => {
    for (const notify of listeners) notify()
  }, TICK_MS)
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    clearInterval(timer)
    timer = undefined
  }
}

export function useRelativeDate(
  at: number | string | null,
  empty: string,
): string {
  return useSyncExternalStore(subscribe, () =>
    at === null ? empty : formatDate(new Date(at).getTime()),
  )
}
