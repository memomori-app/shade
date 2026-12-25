import { act, waitFor } from '@testing-library/react'
import { expect, onTestFinished, vi } from 'vitest'

export function controlAnimations() {
  vi.useFakeTimers({
    toFake: ['requestAnimationFrame', 'cancelAnimationFrame'],
  })
  onTestFinished(() => {
    vi.useRealTimers()
  })
}

function runningAnimations() {
  return document
    .getAnimations()
    .filter(
      (animation) =>
        animation.playState !== 'finished' &&
        animation.effect?.getTiming().iterations !== Infinity,
    )
}

export async function finishAnimations() {
  for (let frame = 0; frame < 10; frame++) {
    const running = runningAnimations()
    if (running.length === 0 && vi.getTimerCount() === 0) return
    await act(async () => {
      for (const animation of running) animation.finish()
      vi.advanceTimersToNextFrame()
    })
  }
  throw new Error('Animations still running after 10 frames')
}

export async function waitUntilClosed(find: () => Element | null) {
  await waitFor(async () => {
    await finishAnimations()
    expect(find()).toBeNull()
  })
}
