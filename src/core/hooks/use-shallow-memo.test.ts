import { renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { useShallowMemo } from '@memomori-app/shade/core/hooks/use-shallow-memo'

describe('useShallowMemo', () => {
  test('functions are stable but never stale', () => {
    const firstImpl = vi.fn(() => 'first')
    const secondImpl = vi.fn(() => 'second')

    const { result, rerender } = renderHook(
      ({ value }) => useShallowMemo(value),
      {
        initialProps: {
          value: { count: 1, onClick: firstImpl as () => string },
        },
      },
    )
    const stableOnClick = result.current.onClick

    rerender({ value: { count: 1, onClick: secondImpl } })
    expect(result.current.onClick).toBe(stableOnClick)

    expect(stableOnClick()).toBe('second')
    expect(secondImpl).toHaveBeenCalledTimes(1)
    expect(firstImpl).not.toHaveBeenCalled()
  })

  test('returns a new object when data fields change', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useShallowMemo(value),
      { initialProps: { value: { count: 1, onClick: () => {} } } },
    )
    const first = result.current

    rerender({ value: { count: 2, onClick: () => {} } })
    expect(result.current).not.toBe(first)
    expect(result.current.count).toBe(2)
  })

  test('keeps identity across renders that change only function references', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useShallowMemo(value),
      {
        initialProps: {
          value: { count: 1, nested: { a: 1 }, onClick: () => {} },
        },
      },
    )
    const first = result.current

    rerender({ value: { count: 1, nested: { a: 1 }, onClick: () => {} } })
    rerender({ value: { count: 1, nested: { a: 1 }, onClick: () => {} } })

    expect(result.current).toBe(first)
  })

  test('returns a new object when a key is added or removed', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useShallowMemo(value as Record<string, unknown>),
      { initialProps: { value: { a: 1 } as Record<string, unknown> } },
    )
    const first = result.current

    rerender({ value: { a: 1, b: 2 } })
    expect(result.current).not.toBe(first)
    expect(result.current.b).toBe(2)
  })

  test('compares nested plain objects one level deep', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useShallowMemo(value),
      { initialProps: { value: { pending: { save: false } } } },
    )
    const first = result.current

    rerender({ value: { pending: { save: false } } })
    expect(result.current).toBe(first)

    rerender({ value: { pending: { save: true } } })
    expect(result.current).not.toBe(first)
  })
})
