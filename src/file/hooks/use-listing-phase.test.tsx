import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useListingPhase } from '@memomori-app/shade/file/hooks/use-listing-phase'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function setup(initialProps: { pending: boolean; directory: string }) {
  return renderHook(
    ({ pending, directory }: { pending: boolean; directory: string }) =>
      useListingPhase(pending, directory),
    { initialProps },
  )
}

describe('useListingPhase', () => {
  test('a listing that has been up for a while is a target', () => {
    const { result } = setup({ pending: false, directory: 'docs' })

    expect(result.current).toBe('ready')
  })

  test('rows carried over from the previous directory are not', () => {
    const { result } = setup({ pending: true, directory: 'docs' })

    expect(result.current).toBe('placeholder')
  })

  test('rows that just arrived stay untouchable for a reaction time', () => {
    const { result, rerender } = setup({ pending: true, directory: 'docs' })

    rerender({ pending: false, directory: 'docs' })
    expect(result.current).toBe('settling')

    act(() => void vi.advanceTimersByTime(249))
    expect(result.current).toBe('settling')

    act(() => void vi.advanceTimersByTime(1))
    expect(result.current).toBe('ready')
  })

  test('a cached directory that never went pending waits too', () => {
    const { result, rerender } = setup({ pending: false, directory: 'docs' })
    act(() => void vi.advanceTimersByTime(250))
    expect(result.current).toBe('ready')

    rerender({ pending: false, directory: 'docs/inner' })

    expect(result.current).toBe('settling')
    act(() => void vi.advanceTimersByTime(250))
    expect(result.current).toBe('ready')
  })

  test('a listing landing during another wait restarts it', () => {
    const { result, rerender } = setup({ pending: false, directory: 'one' })

    rerender({ pending: false, directory: 'two' })
    act(() => void vi.advanceTimersByTime(200))
    rerender({ pending: false, directory: 'three' })

    act(() => void vi.advanceTimersByTime(200))
    expect(result.current).toBe('settling')

    act(() => void vi.advanceTimersByTime(50))
    expect(result.current).toBe('ready')
  })

  test('refetching the directory in place does not lock the rows', () => {
    const { result, rerender } = setup({ pending: false, directory: 'docs' })
    act(() => void vi.advanceTimersByTime(250))

    rerender({ pending: false, directory: 'docs' })

    expect(result.current).toBe('ready')
  })
})
