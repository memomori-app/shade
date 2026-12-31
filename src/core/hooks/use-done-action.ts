import { useEffect, useState } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

type Phase = 'idle' | 'running' | 'done' | 'failed'

export function useDoneAction(
  action: () => unknown,
  doneMs: number,
  onEnd: (reset: () => void) => void,
) {
  const [phase, setPhase] = useState<Phase>('idle')
  const end = useLatest(onEnd)

  useEffect(() => {
    if (phase === 'idle' || phase === 'running') return
    const finish = () => end.current(() => setPhase('idle'))
    if (phase === 'failed') return finish()
    const timer = setTimeout(finish, doneMs)
    return () => clearTimeout(timer)
  }, [phase, doneMs, end])

  async function run() {
    if (phase !== 'idle') return
    setPhase('running')
    let result: unknown = false
    try {
      result = await action()
    } finally {
      setPhase(result === false ? 'failed' : 'done')
    }
  }

  return { done: phase === 'done', run }
}
