import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { useLiveSelection } from '@memomori-app/shade/file/hooks/use-live-selection'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const selection = {
  count: 1,
  onClear: () => {},
  actions: [{ key: 'delete', label: 'Delete', icon: null, onClick: () => {} }],
}

test('selection actions stay disabled until a new listing has settled', () => {
  const { result, rerender } = renderHook(
    (state: { pending: boolean; listing: string }) =>
      useLiveSelection(selection, state),
    { initialProps: { pending: false, listing: 'photos' } },
  )
  expect(result.current.ready).toBe(true)

  rerender({ pending: true, listing: 'music' })
  expect(result.current.selection.actions[0].disabled).toBe(true)

  rerender({ pending: false, listing: 'music' })
  expect(result.current.selection.actions[0].disabled).toBe(true)

  act(() => {
    vi.advanceTimersByTime(1000)
  })
  expect(result.current).toEqual({ ready: true, selection })
})
