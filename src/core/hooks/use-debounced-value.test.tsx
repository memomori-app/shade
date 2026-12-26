import { act, renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { useDebouncedValue } from '@memomori-app/shade/core/hooks/use-debounced-value'

describe('useDebouncedValue', () => {
  test('updates after the configured delay', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 250),
      { initialProps: { value: 'one' } },
    )

    rerender({ value: 'two' })
    expect(result.current).toBe('one')

    act(() => {
      vi.advanceTimersByTime(249)
    })
    expect(result.current).toBe('one')

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe('two')

    vi.useRealTimers()
  })

  test('a stream of changes only settles on the last one', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 250),
      { initialProps: { value: 'a' } },
    )

    for (const value of ['ab', 'abc', 'abcd']) {
      rerender({ value })
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(result.current).toBe('a')
    }

    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(result.current).toBe('abcd')

    vi.useRealTimers()
  })

  test('going back to the previous value still costs a delay', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 250),
      { initialProps: { value: 'one' } },
    )

    rerender({ value: 'two' })
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(result.current).toBe('two')

    rerender({ value: 'one' })
    expect(result.current).toBe('two')
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(result.current).toBe('one')

    vi.useRealTimers()
  })

  test('changing the delay restarts the pending timer', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebouncedValue(value, delay),
      { initialProps: { value: 'one', delay: 250 } },
    )

    rerender({ value: 'two', delay: 250 })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    rerender({ value: 'two', delay: 1000 })
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(result.current).toBe('one')

    act(() => {
      vi.advanceTimersByTime(800)
    })
    expect(result.current).toBe('two')

    vi.useRealTimers()
  })

  test('unmounting cancels the pending update', () => {
    vi.useFakeTimers()

    const { rerender, unmount } = renderHook(
      ({ value }) => useDebouncedValue(value, 250),
      { initialProps: { value: 'one' } },
    )
    rerender({ value: 'two' })
    expect(vi.getTimerCount()).toBe(1)

    unmount()
    expect(vi.getTimerCount()).toBe(0)

    vi.useRealTimers()
  })
})
