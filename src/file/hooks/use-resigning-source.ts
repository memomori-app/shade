import { useEffect, useRef, useState } from 'react'

const RESIGN_COOLDOWN_MS = 60_000

export type SourceFailure = 'unplayable' | 'unavailable'

type Resume = { at: number; playing: boolean }

type SourcePhase =
  | { kind: 'ready' }
  | { kind: 'refreshing'; resume: Resume }
  | { kind: 'resuming'; resume: Resume }
  | { kind: 'failed'; reason: SourceFailure }

type SourceState = {
  held: string | null
  phase: SourcePhase
}

const INITIAL_STATE: SourceState = { held: null, phase: { kind: 'ready' } }

export function useResigningSource(
  url: string,
  refreshUrl?: () => Promise<string | undefined>,
) {
  const [state, setState] = useState<SourceState>(INITIAL_STATE)
  const stateRef = useRef(state)
  stateRef.current = state
  const refreshedAtRef = useRef<number | null>(null)
  const generationRef = useRef(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      generationRef.current++
    }
  }, [])

  const src = state.held ?? url
  const failure = state.phase.kind === 'failed' ? state.phase.reason : null

  const loaded = async (media: HTMLMediaElement) => {
    const { phase } = stateRef.current
    const currentSrc = stateRef.current.held ?? url
    setState({ held: currentSrc, phase: { kind: 'ready' } })
    if (phase.kind !== 'resuming') return
    media.currentTime = phase.resume.at
    if (phase.resume.playing) await media.play().catch(() => undefined)
  }

  const failed = async (media: HTMLMediaElement) => {
    const { phase } = stateRef.current
    if (phase.kind === 'refreshing') return
    const now = Date.now()
    const mayHaveExpired =
      refreshedAtRef.current === null ||
      now - refreshedAtRef.current >= RESIGN_COOLDOWN_MS
    if (!refreshUrl || !mayHaveExpired) {
      setState((prev) => ({
        ...prev,
        phase: {
          kind: 'failed',
          reason:
            media.error?.code === MediaError.MEDIA_ERR_NETWORK
              ? 'unavailable'
              : 'unplayable',
        },
      }))
      return
    }
    const resume: Resume =
      phase.kind === 'resuming'
        ? phase.resume
        : { at: media.currentTime, playing: !media.paused }
    refreshedAtRef.current = now
    const generation = ++generationRef.current
    const currentSrc = stateRef.current.held ?? url
    const refreshing: SourceState = {
      held: stateRef.current.held,
      phase: { kind: 'refreshing', resume },
    }
    stateRef.current = refreshing
    setState(refreshing)
    const next = await refreshUrl().catch(() => undefined)
    if (!mountedRef.current || generationRef.current !== generation) return
    if (next && next !== currentSrc) {
      setState({ held: next, phase: { kind: 'resuming', resume } })
    } else {
      setState((prev) => ({
        ...prev,
        phase: { kind: 'failed', reason: 'unavailable' },
      }))
    }
  }

  const retry = () => {
    generationRef.current++
    refreshedAtRef.current = null
    stateRef.current = INITIAL_STATE
    setState(INITIAL_STATE)
  }

  return {
    src,
    failure,
    loaded,
    failed,
    retry: failure === 'unavailable' ? retry : undefined,
  }
}
