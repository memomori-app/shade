import { useState } from 'react'

const RESIGN_COOLDOWN_MS = 60_000

export type SourceFailure = 'unplayable' | 'unavailable'

type Resume = { at: number; playing: boolean }

type SourcePhase =
  | { kind: 'ready'; resume: null }
  | { kind: 'refreshing' | 'resuming'; resume: Resume }
  | { kind: 'failed'; reason: SourceFailure; resume: Resume | null }

const READY: SourcePhase = { kind: 'ready', resume: null }

export function useResigningSource(
  url: string,
  refreshUrl?: () => Promise<string | undefined>,
) {
  const [held, setHeld] = useState<string | null>(null)
  const [phase, setPhase] = useState<SourcePhase>(READY)
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null)
  const src = held ?? url
  const failure = phase.kind === 'failed' ? phase.reason : null

  const loaded = async (media: HTMLMediaElement) => {
    setHeld(src)
    setPhase(READY)
    if (phase.kind !== 'resuming') return
    media.currentTime = phase.resume.at
    if (phase.resume.playing) await media.play().catch(() => undefined)
  }

  const failed = async (media: HTMLMediaElement) => {
    if (phase.kind === 'refreshing') return
    const now = Date.now()
    const mayHaveExpired =
      refreshedAt === null || now - refreshedAt >= RESIGN_COOLDOWN_MS
    if (!refreshUrl || !mayHaveExpired) {
      setPhase({
        kind: 'failed',
        reason:
          media.error?.code === MediaError.MEDIA_ERR_NETWORK
            ? 'unavailable'
            : 'unplayable',
        resume: phase.resume,
      })
      return
    }
    const resume = phase.resume ?? {
      at: media.currentTime,
      playing: !media.paused,
    }
    setRefreshedAt(now)
    setPhase({ kind: 'refreshing', resume })
    const next = await refreshUrl().catch(() => undefined)
    if (next && next !== src) {
      setHeld(next)
      setPhase({ kind: 'resuming', resume })
    } else {
      setPhase({ kind: 'failed', reason: 'unavailable', resume })
    }
  }

  const retry = () => {
    setHeld(null)
    setRefreshedAt(null)
    setPhase(phase.resume ? { kind: 'resuming', resume: phase.resume } : READY)
  }

  return {
    src,
    failure,
    loaded,
    failed,
    retry: failure === 'unavailable' ? retry : undefined,
  }
}
