import { useState } from 'react'

const RESIGN_COOLDOWN_MS = 60_000

export type SourceFailure = 'unplayable' | 'unavailable'

type Resume = { at: number; playing: boolean }

export function useResigningSource(
  url: string,
  refreshUrl?: () => Promise<string | undefined>,
) {
  const [held, setHeld] = useState<string | null>(null)
  const [resume, setResume] = useState<Resume | null>(null)
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null)
  const [failure, setFailure] = useState<SourceFailure | null>(null)
  const src = held ?? url

  const loaded = async (media: HTMLMediaElement) => {
    setHeld(src)
    if (!resume) return
    media.currentTime = resume.at
    setResume(null)
    if (resume.playing) await media.play().catch(() => undefined)
  }

  const failed = async (media: HTMLMediaElement) => {
    const now = Date.now()
    const mayHaveExpired =
      refreshedAt === null || now - refreshedAt >= RESIGN_COOLDOWN_MS
    if (!refreshUrl || !mayHaveExpired) {
      setFailure(
        media.error?.code === MediaError.MEDIA_ERR_NETWORK
          ? 'unavailable'
          : 'unplayable',
      )
      return
    }
    setRefreshedAt(now)
    setResume({
      at: resume?.at ?? media.currentTime,
      playing: resume?.playing ?? !media.paused,
    })
    const next = await refreshUrl().catch(() => undefined)
    if (next && next !== src) setHeld(next)
    else setFailure('unavailable')
  }

  const retry = () => {
    setHeld(null)
    setRefreshedAt(null)
    setFailure(null)
  }

  return {
    src,
    failure,
    loaded,
    failed,
    retry: failure === 'unavailable' ? retry : undefined,
  }
}
