import { act, render, screen } from '@testing-library/react'
import { expect, onTestFinished, test, vi } from 'vitest'
import { Timestamp } from '@memomori-app/shade/core/components/atoms/timestamp'

test('a relative time keeps up with the clock while it is on screen', () => {
  vi.useFakeTimers()
  onTestFinished(() => {
    vi.useRealTimers()
  })
  render(<Timestamp at={Date.now()} />)
  const time = screen.getByText('Just now')

  act(() => vi.advanceTimersByTime(60_000))

  expect(time.textContent).toBe('1m ago')
  expect(time.title).toContain(String(new Date().getFullYear()))
})
