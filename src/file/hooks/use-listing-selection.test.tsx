import { act, fireEvent, renderHook } from '@testing-library/react'
import { expect, test } from 'vitest'
import { useListingSelection } from '@memomori-app/shade/file/hooks/use-listing-selection'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

const entries = ['a', 'b', 'c', 'd'].map(
  (id) => ({ kind: 'file', id }) as ListEntry,
)

function setup(takesKeys?: boolean) {
  return renderHook(
    ({ scopeTotal }: { scopeTotal?: number }) =>
      useListingSelection({
        entries,
        scopeKey: 'work',
        isPending: false,
        isPlaceholder: scopeTotal === undefined,
        scopeTotal,
        hasNextPage: true,
        takesKeys,
      }),
    { initialProps: { scopeTotal: 20 as number | undefined } },
  )
}

test('unticking half the loaded rows keeps the rest selected while a new sort loads', () => {
  const { result, rerender } = setup()
  act(() => result.current.toggleSelectAll())
  act(() => result.current.toggleEntry(entries[0]))
  act(() => result.current.toggleEntry(entries[1]))
  expect(result.current.count).toBe(18)

  rerender({ scopeTotal: undefined })
  expect(result.current.count).toBe(2)

  rerender({ scopeTotal: 20 })
  expect(result.current.count).toBe(18)
})

test.each([
  [true, 20],
  [false, 0],
])(
  'the select all key selects only in a list that takes keys (%s)',
  (takesKeys, count) => {
    const { result } = setup(takesKeys)
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA', ctrlKey: true })
    expect(result.current.count).toBe(count)
  },
)
