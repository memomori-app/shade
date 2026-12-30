import { useEffect, useMemo, useState } from 'react'
import { useResetOn } from '@memomori-app/shade/core/hooks/use-reset-on'
import {
  formatDuration,
  formatSize,
} from '@memomori-app/shade/core/utils/format'
import type {
  UploadEntry,
  UploadSummary,
} from '@memomori-app/shade/file/state/domain/upload'

const ESTIMATE_AFTER_MS = 2000

function useClock(running: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running])
  return now
}

function describeThroughput(summary: UploadSummary, now: number) {
  if (summary.allDone || summary.startedAt === null) return null
  const elapsed = now - summary.startedAt
  if (elapsed < ESTIMATE_AFTER_MS || summary.bytesLoaded === 0) return null
  const perSecond = summary.bytesLoaded / (elapsed / 1000)
  const remaining = (summary.bytesTotal - summary.bytesLoaded) / perSecond
  return `${formatSize(perSecond)}/s · ${formatDuration(remaining)} left`
}

function progressRatio(summary: UploadSummary) {
  if (summary.total === 0) return 0
  if (summary.bytesTotal === 0) return summary.finished / summary.total
  return summary.bytesLoaded / summary.bytesTotal
}

function failuresFirst(entries: UploadEntry[]) {
  const failed: UploadEntry[] = []
  const rest: UploadEntry[] = []
  for (const entry of entries) {
    ;(entry.status === 'failed' ? failed : rest).push(entry)
  }
  return failed.length === 0 ? entries : [...failed, ...rest]
}

export function useUploadStatus(
  entries: UploadEntry[],
  summary: UploadSummary,
) {
  const [minimized, setMinimized] = useState(false)
  useResetOn(String(summary.startedAt), () => setMinimized(false))
  const now = useClock(!summary.allDone)
  const ordered = useMemo(() => failuresFirst(entries), [entries])
  const count = `${summary.finished.toLocaleString()}/${summary.total.toLocaleString()}`
  const size = `${formatSize(summary.bytesLoaded)} / ${formatSize(summary.bytesTotal)}`
  const throughput = describeThroughput(summary, now)

  return {
    minimized,
    setMinimized,
    ordered,
    ratio: progressRatio(summary),
    failed: summary.allDone && summary.failed > 0,
    totals: [count, size, throughput].filter(Boolean).join(' · '),
  }
}
