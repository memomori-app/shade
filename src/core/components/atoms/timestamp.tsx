import { useSyncExternalStore } from 'react'
import {
  formatDate,
  formatMediumDateTime,
} from '@memomori-app/shade/core/utils/format'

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

export function Timestamp({
  at,
  empty = 'Never',
}: {
  at: number | string | null
  empty?: string
}) {
  const date = at === null ? null : new Date(at)
  const text = useSyncExternalStore(subscribe, () =>
    date ? formatDate(date.getTime()) : empty,
  )
  if (!date) return text

  const iso = date.toISOString()
  return (
    <time dateTime={iso} title={formatMediumDateTime(iso)}>
      {text}
    </time>
  )
}
