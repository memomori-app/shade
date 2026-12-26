import { act, renderHook } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import {
  useItemSelection,
  type SelectionState,
} from '@memomori-app/shade/file/hooks/use-item-selection'
import { itemKey } from '@memomori-app/shade/file/state/domain/list-entry'

const keysOf = (state: SelectionState) =>
  state.mode === 'explicit' ? state.keys : state.excluded

const items = [
  { kind: 'directory', id: 'd1' },
  { kind: 'file', id: 'a' },
  { kind: 'file', id: 'b' },
  { kind: 'file', id: 'c' },
]

const key = (id: string) => itemKey(items.find((i) => i.id === id)!.kind, id)

describe('useItemSelection', () => {
  test('toggles a key on and back off', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('file', 'a'))
    expect(keysOf(result.current.state)).toEqual(new Set([key('a')]))

    act(() => result.current.toggle('file', 'a'))
    expect(keysOf(result.current.state).size).toBe(0)
  })

  test('drops an explicit or scoped selection when the owner changes', () => {
    const { result, rerender } = renderHook(
      ({ owner }: { owner: string }) => useItemSelection(owner),
      { initialProps: { owner: 'ws-1' } },
    )

    act(() => result.current.toggle('file', 'a'))
    expect(keysOf(result.current.state).size).toBe(1)

    rerender({ owner: 'ws-2' })

    expect(keysOf(result.current.state).size).toBe(0)
    expect(result.current.state.mode).toBe('explicit')

    act(() => result.current.selectAllInScope())
    expect(result.current.state.mode).toBe('all')

    rerender({ owner: 'ws-3' })

    expect(result.current.state.mode).toBe('explicit')
    expect(keysOf(result.current.state).size).toBe(0)
  })

  test('shift-toggle selects the inclusive range from the last toggled anchor', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('directory', 'd1'))
    act(() => result.current.shiftToggle(items, 'file', 'c'))

    expect(keysOf(result.current.state)).toEqual(
      new Set([key('d1'), key('a'), key('b'), key('c')]),
    )
  })

  test('shift-toggle spans a range selected bottom-up too', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('file', 'c'))
    act(() => result.current.shiftToggle(items, 'file', 'a'))

    expect(keysOf(result.current.state)).toEqual(
      new Set([key('a'), key('b'), key('c')]),
    )
  })

  test('shift-toggle on an already selected key removes just that key', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('file', 'a'))
    act(() => result.current.shiftToggle(items, 'file', 'c'))
    act(() => result.current.shiftToggle(items, 'file', 'b'))

    expect(keysOf(result.current.state)).toEqual(new Set([key('a'), key('c')]))
  })

  test('shift-toggles batched into one tick both apply', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('file', 'a'))
    act(() => {
      result.current.shiftToggle(items, 'file', 'b')
      result.current.shiftToggle(items, 'file', 'c')
    })

    expect(keysOf(result.current.state)).toEqual(
      new Set([key('a'), key('b'), key('c')]),
    )
  })

  test('shift-toggle falls back to a plain toggle without an anchor', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.shiftToggle(items, 'file', 'b'))
    expect(keysOf(result.current.state)).toEqual(new Set([key('b')]))
  })

  test('shift-toggle falls back to a plain toggle when the anchor has gone', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('file', 'a'))
    const withoutAnchor = items.filter((i) => i.id !== 'a')
    act(() => result.current.shiftToggle(withoutAnchor, 'file', 'c'))

    expect(keysOf(result.current.state)).toEqual(new Set([key('a'), key('c')]))
  })

  test('clearing a batch it acted on drops the range anchor', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.toggle('directory', 'd1'))
    act(() => result.current.clearIf(result.current.state))
    act(() => result.current.shiftToggle(items, 'file', 'c'))

    expect(keysOf(result.current.state)).toEqual(new Set([key('c')]))
  })

  test('clear drops the selection and the range anchor', () => {
    const { result } = renderHook(() => useItemSelection('ws-1'))

    act(() => result.current.selectAll(items))
    expect(keysOf(result.current.state).size).toBe(4)

    act(() => result.current.clear())
    expect(keysOf(result.current.state).size).toBe(0)

    act(() => result.current.shiftToggle(items, 'file', 'c'))
    expect(keysOf(result.current.state)).toEqual(new Set([key('c')]))
  })
})
