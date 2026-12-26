import { describe, expect, test, vi } from 'vitest'
import { buildSelectionActions } from '@memomori-app/shade/file/lib/entry-actions'
import type { SelectionAction } from '@memomori-app/shade/file/state/domain/list-entry'

describe('buildSelectionActions', () => {
  const move: SelectionAction = {
    key: 'move',
    label: 'Move',
    icon: null,
    onClick: vi.fn(),
  }
  const remove: SelectionAction = {
    key: 'delete',
    label: 'Delete',
    icon: null,
    onClick: vi.fn(),
    danger: true,
  }

  test('a single checked entry keeps the bare label', () => {
    expect(
      buildSelectionActions([move, remove], 1).map((a) => a.label),
    ).toEqual(['Move', 'Delete'])
  })

  test('several checked entries put the count in every label', () => {
    expect(
      buildSelectionActions([move, remove], 5).map((a) => a.label),
    ).toEqual(['Move 5 items', 'Delete 5 items'])
  })

  test('only a destructive action opens its own group', () => {
    const [moveAction, deleteAction] = buildSelectionActions([move, remove], 2)

    expect(moveAction.separatorBefore).toBeFalsy()
    expect(deleteAction.separatorBefore).toBe(true)
  })

  test('a pending action is also disabled', () => {
    const [action] = buildSelectionActions([{ ...move, pending: true }], 1)

    expect(action.pending).toBe(true)
    expect(action.disabled).toBe(true)
  })
})
