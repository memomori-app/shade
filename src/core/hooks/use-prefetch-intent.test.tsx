import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  cleanup()
})

describe('usePrefetchIntent', () => {
  test('pressing prefetches at once', () => {
    const prefetch = vi.fn()
    const { result } = renderHook(() => usePrefetchIntent(prefetch))

    act(() => result.current.onPointerDown())

    expect(prefetch).toHaveBeenCalledTimes(1)
  })

  test('hovering prefetches after a short pause', () => {
    const prefetch = vi.fn()
    const { result } = renderHook(() => usePrefetchIntent(prefetch))

    act(() => result.current.onPointerEnter())
    expect(prefetch).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(100))
    expect(prefetch).toHaveBeenCalledTimes(1)
  })

  test('leaving before the pause cancels the hover prefetch', () => {
    const prefetch = vi.fn()
    const { result } = renderHook(() => usePrefetchIntent(prefetch))

    act(() => result.current.onPointerEnter())
    act(() => result.current.onPointerLeave())
    act(() => vi.advanceTimersByTime(1000))

    expect(prefetch).not.toHaveBeenCalled()
  })

  test('pressing during the pause prefetches once, not twice', () => {
    const prefetch = vi.fn()
    const { result } = renderHook(() => usePrefetchIntent(prefetch))

    act(() => result.current.onPointerEnter())
    act(() => result.current.onPointerDown())
    act(() => vi.advanceTimersByTime(1000))

    expect(prefetch).toHaveBeenCalledTimes(1)
  })

  test('without a prefetch the handlers are inert', () => {
    const { result } = renderHook(() => usePrefetchIntent(undefined))

    expect(() => {
      result.current.onPointerEnter()
      result.current.onPointerDown()
      result.current.onPointerLeave()
    }).not.toThrow()
  })
})
