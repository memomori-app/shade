import { render, renderHook } from '@testing-library/react'
import { memo, type ReactNode } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  FileListProvider,
  openEntryFromClick,
  useEntryState,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { UPDATED_COLUMN } from '@memomori-app/shade/file/state/domain/columns'
import { DELETED_COLUMN } from '@memomori-app/shade/file/test-fixtures/deleted-column'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

const ownAction: MenuAction = {
  key: 'edit',
  label: 'Rename',
  icon: null,
  onClick: () => {},
}

function baseContext(
  overrides: Partial<FileListContextValue> = {},
): FileListContextValue {
  return {
    selected: new Set(),
    selecting: false,
    onOpen: vi.fn(),
    getActions: () => [ownAction],
    ...overrides,
  }
}

function renderEntry(entry: ListEntry, ctx: FileListContextValue) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <FileListProvider value={ctx}>{children}</FileListProvider>
  )
  return renderHook(() => useEntryState(entry, entry.id), { wrapper }).result
    .current
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useEntryState', () => {
  test('a directory is never the previewed entry, even with a matching id', () => {
    const dir = directoryEntryFixture('notes')
    const state = renderEntry(dir, baseContext({ previewId: dir.id }))

    expect(state.previewing).toBe(false)
    expect(state.previewOpen).toBe(true)
  })

  test('a file is previewing when the pane shows its id', () => {
    const file = fileEntry('a.md')

    expect(
      renderEntry(file, baseContext({ previewId: file.id })).previewing,
    ).toBe(true)
  })

  test("a checked entry's menu is the selection's actions, counted", () => {
    const file = fileEntry('a.md')
    const state = renderEntry(
      file,
      baseContext({
        selected: new Set([file.id, 'other']),
        selectionActions: [
          { key: 'move', label: 'Move', icon: null, onClick: () => {} },
        ],
      }),
    )

    expect(state.menuActions.map((a) => a.label)).toEqual(['Move 2 items'])
    expect(state.actions).toEqual([ownAction])
  })

  test('an unchecked entry keeps its own menu while others are checked', () => {
    const file = fileEntry('a.md')
    const state = renderEntry(
      file,
      baseContext({
        selected: new Set(['other']),
        selectionActions: [
          { key: 'move', label: 'Move', icon: null, onClick: () => {} },
        ],
      }),
    )

    expect(state.menuActions).toEqual([ownAction])
  })

  test('a checked entry with no selection actions keeps its own menu', () => {
    const file = fileEntry('a.md')
    const state = renderEntry(
      file,
      baseContext({ selected: new Set([file.id]), selectionActions: [] }),
    )

    expect(state.menuActions).toEqual([ownAction])
  })

  test('editing needs both rename callbacks, not just a matching key', () => {
    const file = fileEntry('a.md')

    expect(
      renderEntry(
        file,
        baseContext({ editingKey: file.id, onSubmitRename: vi.fn() }),
      ).editing,
    ).toBe(false)
    expect(
      renderEntry(
        file,
        baseContext({
          editingKey: file.id,
          onSubmitRename: vi.fn(),
          onCancelRename: vi.fn(),
        }),
      ).editing,
    ).toBe(true)
  })

  test('selection handlers exist only when the list can select', () => {
    const file = fileEntry('a.md')

    const readOnly = renderEntry(file, baseContext())
    expect(readOnly.selectable).toBe(false)
    expect(readOnly.toggleSelect).toBeUndefined()

    const selectable = renderEntry(
      file,
      baseContext({ onToggleSelect: vi.fn(), onShiftToggleSelect: vi.fn() }),
    )
    expect(selectable.selectable).toBe(true)
    expect(selectable.toggleSelect).toBeDefined()
    expect(selectable.shiftToggleSelect).toBeDefined()
  })
})

describe('openEntryFromClick', () => {
  const file = fileEntry('a.md')

  function click(modifiers: Partial<React.MouseEvent> = {}) {
    return { ctrlKey: false, metaKey: false, ...modifiers } as React.MouseEvent
  }

  test.each(['ctrlKey', 'metaKey'] as const)(
    'a %s click opens the href in a new tab instead of in the app',
    (modifier) => {
      const open = vi.spyOn(window, 'open').mockImplementation(() => null)
      const onOpen = vi.fn()

      openEntryFromClick(click({ [modifier]: true }), file, {
        onOpen,
        getEntryHref: () => '/f/a.md',
      })

      expect(open).toHaveBeenCalledWith('/f/a.md', '_blank', 'noopener')
      expect(onOpen).not.toHaveBeenCalled()
    },
  )

  test('a modified click with no href falls through to the in-app open', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const onOpen = vi.fn()

    openEntryFromClick(click({ ctrlKey: true }), file, { onOpen })

    expect(open).not.toHaveBeenCalled()
    expect(onOpen).toHaveBeenCalledWith(file)
  })

  test('a plain click opens in the app even with an href', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const onOpen = vi.fn()

    openEntryFromClick(click(), file, { onOpen, getEntryHref: () => '/f/a.md' })

    expect(open).not.toHaveBeenCalled()
    expect(onOpen).toHaveBeenCalledWith(file)
  })
})

describe('row re-renders', () => {
  const first = fileEntry('a.md')
  const second = fileEntry('b.md')
  const third = fileEntry('c.md')
  const entries = [first, second, third]

  function harness() {
    const renders = new Map<string, number>()

    const Row = memo(function Row({ entry }: { entry: ListEntry }) {
      renders.set(entry.id, (renders.get(entry.id) ?? 0) + 1)
      const state = useEntryState(entry, entry.id)
      return <span data-testid={entry.id}>{String(state.selected)}</span>
    })
    const getActions = () => [ownAction]
    const pageValue = (overrides: Partial<FileListContextValue> = {}) =>
      ({
        selected: new Set<string>(),
        selecting: false,
        onOpen: () => {},
        getActions,
        pendingActionsOf: () => '',
        onToggleSelect: () => {},
        onSubmitRename: () => {},
        onCancelRename: () => {},
        selectionActions: [],
        ...overrides,
      }) as FileListContextValue

    const tree = (value: FileListContextValue) => (
      <FileListProvider value={value}>
        {entries.map((entry) => (
          <Row key={entry.id} entry={entry} />
        ))}
      </FileListProvider>
    )

    const { rerender } = render(tree(pageValue()))
    return {
      renders,
      rerender: (overrides: Partial<FileListContextValue> = {}) =>
        rerender(tree(pageValue(overrides))),
    }
  }

  test('a page render that changes nothing a row shows leaves every row alone', () => {
    const h = harness()
    const before = new Map(h.renders)

    h.rerender()

    expect(h.renders).toEqual(before)
  })

  test('the same columns in a new array leave every row alone', () => {
    const h = harness()
    h.rerender({ columns: [UPDATED_COLUMN] })
    const before = new Map(h.renders)

    h.rerender({ columns: [UPDATED_COLUMN] })
    expect(h.renders).toEqual(before)

    h.rerender({ columns: [DELETED_COLUMN] })
    expect(h.renders.get(first.id)).toBe(before.get(first.id)! + 1)
  })

  test('checking one row leaves the unchecked rows alone once selection is already on', () => {
    const h = harness()
    h.rerender({ selected: new Set([first.id]), selecting: true })
    const before = new Map(h.renders)

    h.rerender({ selected: new Set([first.id, second.id]), selecting: true })

    expect(h.renders.get(second.id)).toBe(before.get(second.id)! + 1)
    expect(h.renders.get(third.id)).toBe(before.get(third.id))
  })

  test("a row's pending action redraws that row and no other", () => {
    const h = harness()
    const before = new Map(h.renders)

    h.rerender({ pendingActionsOf: (id) => (id === second.id ? 'star' : '') })

    expect(h.renders.get(second.id)).toBe(before.get(second.id)! + 1)
    expect(h.renders.get(first.id)).toBe(before.get(first.id))
  })

  test('a changed action builder reaches every row', () => {
    const h = harness()
    const before = new Map(h.renders)

    h.rerender({ getActions: () => [ownAction] })

    expect(h.renders.get(first.id)).toBe(before.get(first.id)! + 1)
    expect(h.renders.get(second.id)).toBe(before.get(second.id)! + 1)
    expect(h.renders.get(third.id)).toBe(before.get(third.id)! + 1)
  })
})
