import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useCopyToClipboard } from '@memomori-app/shade/core/hooks/use-copy-to-clipboard'

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  writeText.mockReset()
  writeText.mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
})

describe('useCopyToClipboard', () => {
  test('flags copied and clears it after the timeout', async () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useCopyToClipboard())

    await act(async () => {
      await result.current.copy('hello')
    })
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(result.current.copied).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1999)
    })
    expect(result.current.copied).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.copied).toBe(false)

    vi.useRealTimers()
  })

  test('copying again restarts the window rather than stacking timers', async () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useCopyToClipboard())

    await act(async () => {
      await result.current.copy('a')
    })
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    await act(async () => {
      await result.current.copy('b')
    })

    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(result.current.copied).toBe(true)

    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(result.current.copied).toBe(false)

    vi.useRealTimers()
  })

  test('a denied clipboard write never claims success', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const { result } = renderHook(() => useCopyToClipboard())

    await act(async () => {
      await result.current.copy('a')
    })

    expect(result.current.copied).toBe(false)
  })

  test('a browser without a clipboard API does not report a copy', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })
    const { result } = renderHook(() => useCopyToClipboard())

    await act(async () => {
      await result.current.copy('a')
    })

    expect(result.current.copied).toBe(false)
  })

  test('unmounting cancels the pending reset', async () => {
    vi.useFakeTimers()
    const { result, unmount } = renderHook(() => useCopyToClipboard())

    await act(async () => {
      await result.current.copy('a')
    })
    expect(vi.getTimerCount()).toBe(1)

    unmount()
    expect(vi.getTimerCount()).toBe(0)

    vi.useRealTimers()
  })
})
