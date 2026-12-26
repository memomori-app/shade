import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, onTestFinished, test, vi } from 'vitest'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { FileList } from '@memomori-app/shade/file/components/organisms/file-list'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  entryKey,
  entryName,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import {
  fileEntry,
  directoryEntryFixture,
} from '@memomori-app/shade/file/test-fixtures/list-entry'
import { TestRowSheetProvider } from '@memomori-app/shade/file/test-fixtures/row-sheet'

const { virtualRowsOptions } = vi.hoisted(() => ({
  virtualRowsOptions: {
    current: null as null | { getItemKey?: (i: number) => unknown },
  },
}))
vi.mock(
  '@memomori-app/shade/core/hooks/use-virtual-rows',
  async (importOriginal) => {
    const mod =
      await importOriginal<
        typeof import('@memomori-app/shade/core/hooks/use-virtual-rows')
      >()
    return {
      ...mod,
      useVirtualRows: (options: Parameters<typeof mod.useVirtualRows>[0]) => {
        virtualRowsOptions.current = options
        return mod.useVirtualRows(options)
      },
    }
  },
)

function rowFor(fileName: string) {
  return screen.getByText(getBaseName(fileName))
}

function renderList(
  entries: ListEntry[],
  overrides: Partial<FileListContextValue> = {},
) {
  const value: FileListContextValue = {
    selected: new Set(),
    selecting: false,
    onOpen: () => {},
    getActions: () => [],
    ...overrides,
  }
  return render(
    <FileListProvider value={value}>
      <FileList entries={entries} />
    </FileListProvider>,
    { wrapper: TestRowSheetProvider },
  )
}

describe('FileList rows', () => {
  test('a row names the file with its extension, whatever the kind', () => {
    renderList([
      fileEntry('notes.md'),
      fileEntry('sketch.excalidraw'),
      fileEntry('photo.png'),
    ])

    expect(screen.getByText('notes.md')).toBeDefined()
    expect(screen.getByText('sketch.excalidraw')).toBeDefined()
    expect(screen.getByText('photo.png')).toBeDefined()
  })

  test('shows a child count for directories and a byte size for files', () => {
    renderList([
      directoryEntryFixture('docs', { itemCount: 2 }),
      fileEntry('a.md', { size: 2048 }),
    ])

    expect(screen.getAllByText('2 items').length).toBeGreaterThan(0)
    expect(screen.getAllByText('2 KB').length).toBeGreaterThan(0)
  })

  test('ctrl-click opens the href the list supplied instead of navigating', () => {
    const onOpen = vi.fn()
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const entry = fileEntry('a.md')
    renderList([entry], {
      onOpen,
      getEntryHref: (e) => (e.kind === 'file' ? `/f/${e.id}` : undefined),
    })

    fireEvent.click(rowFor('a.md'), { ctrlKey: true })

    expect(open).toHaveBeenCalledWith(`/f/${entry.id}`, '_blank', 'noopener')
    expect(onOpen).not.toHaveBeenCalled()
    open.mockRestore()
  })
})

describe('FileList keyboard access', () => {
  const withHref = {
    getEntryHref: (e: ListEntry) =>
      e.kind === 'directory' ? undefined : `/files/${entryName(e)}`,
  }

  function rowBodyFor(fileName: string) {
    return rowFor(fileName).closest('[data-row-body]') as HTMLElement
  }

  test('a row with a href is an anchor the browser can open in a new tab', () => {
    const entry = fileEntry('a.md')
    renderList([entry], withHref)

    const body = rowBodyFor('a.md')
    expect(body.tagName).toBe('A')
    expect(body.getAttribute('href')).toBe('/files/a.md')
  })

  test('the first row is the one tab reaches, the rest are skipped', () => {
    renderList([fileEntry('a.md'), fileEntry('b.md')], withHref)

    expect(rowBodyFor('a.md').tabIndex).toBe(0)
    expect(rowBodyFor('b.md').tabIndex).toBe(-1)
  })

  test('the tab stop stays on its entry when a row lands above it', () => {
    const a = fileEntry('a.md')
    const b = fileEntry('b.md')
    const view = renderList([a, b], withHref)
    rowBodyFor('b.md').focus()

    view.rerender(
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
          ...withHref,
        }}
      >
        <FileList entries={[fileEntry('0.md'), a, b]} />
      </FileListProvider>,
    )

    expect(rowBodyFor('b.md').tabIndex).toBe(0)
    expect(rowBodyFor('a.md').tabIndex).toBe(-1)
  })

  test('Enter on a focused row opens the entry', () => {
    const onOpen = vi.fn()
    const entry = directoryEntryFixture('docs')
    renderList([entry], { onOpen })

    const body = screen.getByText('docs').closest('[data-row-body]')!
    fireEvent.keyDown(body, { key: 'Enter' })

    expect(onOpen).toHaveBeenCalledWith(entry)
  })

  test('the arrow keys move focus down and up the list', () => {
    renderList(
      [fileEntry('a.md'), fileEntry('b.md'), fileEntry('c.md')],
      withHref,
    )

    const first = rowBodyFor('a.md')
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rowBodyFor('b.md'))

    fireEvent.keyDown(rowBodyFor('b.md'), { key: 'ArrowUp' })
    expect(document.activeElement).toBe(rowBodyFor('a.md'))
  })

  test('with a preview open, the arrow keys open the file they land on and pass over folders', () => {
    const onOpen = vi.fn()
    const docs = directoryEntryFixture('docs')
    const a = fileEntry('a.md')
    const b = fileEntry('b.md')
    renderList([docs, a, b], { ...withHref, onOpen, previewId: a.id })

    rowBodyFor('a.md').focus()
    fireEvent.keyDown(rowBodyFor('a.md'), { key: 'ArrowUp' })
    expect(onOpen).not.toHaveBeenCalled()

    fireEvent.keyDown(screen.getByText('docs').closest('[data-row-body]')!, {
      key: 'ArrowDown',
    })
    expect(onOpen).toHaveBeenLastCalledWith(a)

    fireEvent.keyDown(rowBodyFor('a.md'), { key: 'End' })
    expect(onOpen).toHaveBeenLastCalledWith(b)
  })

  test('without a preview, the arrow keys only move focus', () => {
    const onOpen = vi.fn()
    renderList([fileEntry('a.md'), fileEntry('b.md')], {
      ...withHref,
      onOpen,
    })

    rowBodyFor('a.md').focus()
    fireEvent.keyDown(rowBodyFor('a.md'), { key: 'ArrowDown' })

    expect(onOpen).not.toHaveBeenCalled()
  })

  test('End jumps to the last row and Home back to the first', () => {
    renderList(
      [fileEntry('a.md'), fileEntry('b.md'), fileEntry('c.md')],
      withHref,
    )

    const first = rowBodyFor('a.md')
    first.focus()
    fireEvent.keyDown(first, { key: 'End' })
    expect(document.activeElement).toBe(rowBodyFor('c.md'))

    fireEvent.keyDown(rowBodyFor('c.md'), { key: 'Home' })
    expect(document.activeElement).toBe(rowBodyFor('a.md'))
  })

  test('the arrow keys stop at the ends instead of wrapping', () => {
    renderList([fileEntry('a.md'), fileEntry('b.md')], withHref)

    const first = rowBodyFor('a.md')
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(first)
  })

  test('a click on a row does not follow its href, so the router owns the navigation', () => {
    const onOpen = vi.fn()
    const entry = fileEntry('a.md')
    renderList([entry], { ...withHref, onOpen })

    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    rowBodyFor('a.md').dispatchEvent(click)

    expect(click.defaultPrevented).toBe(true)
    expect(onOpen).toHaveBeenCalledWith(entry)
  })

  test('the row checkbox still toggles inside an anchor row', () => {
    const onToggleSelect = vi.fn()
    const onOpen = vi.fn()
    const entry = fileEntry('a.md')
    renderList([entry], { ...withHref, onToggleSelect, onOpen })

    fireEvent.click(screen.getByRole('checkbox'))

    expect(onToggleSelect).toHaveBeenCalledWith(entry)
    expect(onOpen).not.toHaveBeenCalled()
  })

  test('a row being renamed is not an anchor, so its input keeps its own clicks', () => {
    const entry = fileEntry('a.md')
    renderList([entry], {
      ...withHref,
      editingKey: entryKey(entry),
      onSubmitRename: () => {},
      onCancelRename: () => {},
    })

    expect(document.querySelector('a[data-row-body]')).toBeNull()
  })
})

describe('FileList selection', () => {
  test('a row click selects instead of opening while a selection is active', () => {
    const onToggleSelect = vi.fn()
    const onOpen = vi.fn()
    const entry = fileEntry('a.md')
    renderList([entry], { onToggleSelect, onOpen, selecting: true })

    fireEvent.click(rowFor('a.md'))

    expect(onToggleSelect).toHaveBeenCalledWith(entry)
    expect(onOpen).not.toHaveBeenCalled()
  })

  test('shift-clicking the row checkbox extends the range instead of toggling one', () => {
    const onToggleSelect = vi.fn()
    const onShiftToggleSelect = vi.fn()
    const entry = fileEntry('b.md')
    renderList([fileEntry('a.md'), entry], {
      onToggleSelect,
      onShiftToggleSelect,
    })

    fireEvent.click(screen.getAllByRole('checkbox')[1], { shiftKey: true })

    expect(onShiftToggleSelect).toHaveBeenCalledWith(entry)
    expect(onToggleSelect).not.toHaveBeenCalled()
  })

  test('a shift-click falls back to a plain toggle when the list has no range handler', () => {
    const onToggleSelect = vi.fn()
    const entry = fileEntry('a.md')
    renderList([entry], { onToggleSelect, selecting: true })

    fireEvent.click(rowFor('a.md'), { shiftKey: true })

    expect(onToggleSelect).toHaveBeenCalledWith(entry)
  })
})

describe('FileList context menu', () => {
  test('right-clicking a row runs that row action', () => {
    const onDelete = vi.fn()
    const entry = fileEntry('a.md')
    renderList([entry], {
      getActions: (e) => [
        {
          key: 'delete',
          label: 'Delete',
          icon: null,
          onClick: () => onDelete(e),
        },
      ],
    })

    fireEvent.contextMenu(rowFor('a.md'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(onDelete).toHaveBeenCalledWith(entry)
  })

  test('the menu offers each row its own actions', () => {
    renderList([fileEntry('a.md'), directoryEntryFixture('docs')], {
      getActions: (e) =>
        e.kind === 'directory'
          ? [
              {
                key: 'archive',
                label: 'Archive',
                icon: null,
                onClick: () => {},
              },
            ]
          : [{ key: 'delete', label: 'Delete', icon: null, onClick: () => {} }],
    })

    fireEvent.contextMenu(screen.getByText('docs'))

    expect(screen.getByRole('menuitem', { name: 'Archive' })).toBeDefined()
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).toBeNull()
  })

  test('right-clicking a checked row offers the actions for the whole selection', () => {
    const onDeleteSelected = vi.fn()
    const entry = fileEntry('a.md')
    renderList([entry, fileEntry('b.md')], {
      selected: new Set([`file:${entry.id}`, 'file:other']),
      selecting: true,
      getActions: () => [
        { key: 'edit', label: 'Rename', icon: null, onClick: () => {} },
        { key: 'delete', label: 'Delete', icon: null, onClick: () => {} },
      ],
      selectionActions: [
        {
          key: 'delete',
          label: 'Delete',
          icon: null,
          onClick: onDeleteSelected,
        },
      ],
    })

    fireEvent.contextMenu(rowFor('a.md'))

    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete 2 items' }))
    expect(onDeleteSelected).toHaveBeenCalled()
    expect(screen.queryByRole('menuitem', { name: 'Rename' })).toBeNull()
  })

  test('a lone checked row is spoken of as itself, not as a count', () => {
    const entry = fileEntry('a.md')
    renderList([entry], {
      selected: new Set([`file:${entry.id}`]),
      selecting: true,
      getActions: () => [],
      selectionActions: [
        { key: 'download', label: 'Download', icon: null, onClick: () => {} },
      ],
    })

    fireEvent.contextMenu(rowFor('a.md'))

    expect(screen.getByRole('menuitem', { name: 'Download' })).toBeDefined()
  })

  test('a row with no actions has no context menu', () => {
    renderList([fileEntry('a.md')])

    fireEvent.contextMenu(rowFor('a.md'))

    expect(screen.queryByRole('menuitem')).toBeNull()
  })
})

describe('FileList windowing', () => {
  test('renders every row when there is no scrolling pane to window against', () => {
    const entries = Array.from({ length: 25 }, (_, i) =>
      fileEntry(`note-${i}.md`),
    )
    renderList(entries)

    expect(rowFor('note-0.md')).toBeDefined()
    expect(rowFor('note-24.md')).toBeDefined()
  })

  test('keys a virtual row by its entry, not its index, so a measured height follows the row', () => {
    const entries = [fileEntry('a.md'), fileEntry('b.md')]
    renderList(entries)

    expect(virtualRowsOptions.current?.getItemKey?.(1)).toBe(
      entryKey(entries[1]),
    )
  })

  test('keeps the same row keys until its entries change, so a render does not lay out every row again', () => {
    const entries = [fileEntry('a.md'), fileEntry('b.md')]
    const list = (entries: ListEntry[]) => (
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
        }}
      >
        <FileList entries={entries} />
      </FileListProvider>
    )
    const { rerender } = render(list(entries), {
      wrapper: TestRowSheetProvider,
    })
    const before = virtualRowsOptions.current?.getItemKey

    rerender(list(entries))
    expect(virtualRowsOptions.current?.getItemKey).toBe(before)

    rerender(list([...entries].reverse()))
    expect(virtualRowsOptions.current?.getItemKey?.(0)).toBe(
      entryKey(entries[1]),
    )
  })
})

describe('FileList preview', () => {
  test('scrolls to the previewed row when another file is previewed, with no row focused', async () => {
    const style = document.createElement('style')
    style.textContent =
      'body>div{position:relative;overflow-y:auto;height:300px}[data-index]{position:absolute;top:0}'
    document.head.append(style)
    onTestFinished(() => style.remove())
    const entries = Array.from({ length: 600 }, (_, i) =>
      fileEntry(`note-${i}.md`),
    )
    const list = (previewId: string) => (
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          previewId,
          onOpen: () => {},
          getActions: () => [],
        }}
      >
        <FileList entries={entries} />
      </FileListProvider>
    )
    const { container, rerender } = render(list(entries[0].id), {
      wrapper: TestRowSheetProvider,
    })
    await vi.waitFor(
      () => expect(container.querySelector('[data-index]')).not.toBeNull(),
      { interval: 1 },
    )
    const inView = (index: number) => {
      const row = container.querySelector(`[data-index="${index}"]`)
      if (!row) return false
      const pane = container.getBoundingClientRect()
      const { top, bottom } = row.getBoundingClientRect()
      return top >= pane.top - 1 && bottom <= pane.bottom + 1
    }

    for (const index of [20, 300, 280, 0]) {
      rerender(list(entries[index].id))
      await vi.waitFor(() => expect(inView(index)).toBe(true), { interval: 1 })
    }
    expect(document.activeElement).toBe(document.body)
  })
})

describe('FileList with many rows', () => {
  test('moving through the rows does not search all of them', async () => {
    const style = document.createElement('style')
    style.textContent = 'body>div{overflow-y:auto;height:300px}'
    document.head.append(style)
    onTestFinished(() => style.remove())
    let reads = 0
    const entries = Array.from({ length: 5000 }, (_, i) => {
      const entry = fileEntry(`note-${i}.md`)
      const { id } = entry
      return Object.defineProperty(entry, 'id', {
        get: () => {
          reads++
          return id
        },
      })
    })
    const { container } = renderList(entries)
    const focused = () =>
      document.activeElement?.closest<HTMLElement>('[data-row-index]')?.dataset
        .rowIndex
    const press = (key: string) =>
      fireEvent.keyDown(document.activeElement ?? document.body, { key })
    await vi.waitFor(
      () => expect(container.querySelector('[data-index]')).not.toBeNull(),
      { interval: 1 },
    )
    act(() => container.querySelector<HTMLElement>('[data-row-body]')?.focus())
    press('End')
    await vi.waitFor(() => expect(focused()).toBe('4999'), { interval: 1 })

    reads = 0
    press('ArrowUp')
    await vi.waitFor(() => expect(focused()).toBe('4998'), { interval: 1 })

    expect(reads).toBeLessThan(entries.length)
  })
})

describe('FileList renaming', () => {
  test('offers a rename affordance per row when the list supports it', () => {
    const onStartRename = vi.fn()
    const entry = directoryEntryFixture('docs')
    renderList([entry], { onStartRename })

    fireEvent.click(screen.getByLabelText('Rename'))
    expect(onStartRename).toHaveBeenCalledWith(entry)
  })

  test('has no rename affordance when the list does not support it', () => {
    renderList([directoryEntryFixture('docs')])
    expect(screen.queryByLabelText('Rename')).toBeNull()
  })

  test('renames a directory using its whole name', () => {
    const onSubmitRename = vi.fn()
    const entry = directoryEntryFixture('docs')
    renderList([entry], {
      editingKey: `directory:${entry.id}`,
      onSubmitRename,
      onCancelRename: () => {},
    })

    const input = screen.getByDisplayValue('docs')
    fireEvent.change(input, { target: { value: 'archive' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmitRename).toHaveBeenCalledWith(entry, 'archive')
  })

  test('renames a file by its stem and puts the extension back', () => {
    const onSubmitRename = vi.fn()
    const entry = fileEntry('photo.png')
    renderList([entry], {
      editingKey: `file:${entry.id}`,
      onSubmitRename,
      onCancelRename: () => {},
    })

    const input = screen.getByDisplayValue('photo')
    fireEvent.change(input, { target: { value: 'holiday' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmitRename).toHaveBeenCalledWith(entry, 'holiday.png')
  })

  test('only the row being edited swaps in an input', () => {
    const dir = directoryEntryFixture('docs')
    renderList([dir, fileEntry('a.md')], {
      editingKey: `directory:${dir.id}`,
      onSubmitRename: () => {},
      onCancelRename: () => {},
    })

    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(screen.getByDisplayValue('docs')).toBeDefined()
  })
})

describe('FileList focus restoration', () => {
  const withHref = {
    getEntryHref: (e: ListEntry) =>
      e.kind === 'directory' ? undefined : `/files/${entryName(e)}`,
  }

  function rowBody(fileName: string) {
    return rowFor(fileName).closest('[data-row-body]') as HTMLElement
  }

  test('a deleted row hands focus to the row that took its place', () => {
    const a = fileEntry('a.md')
    const b = fileEntry('b.md')
    const { rerender } = renderList([a, b], withHref)

    rowBody('a.md').focus()
    rerender(
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
          ...withHref,
        }}
      >
        <FileList entries={[b]} />
      </FileListProvider>,
    )

    expect(document.activeElement).toBe(rowBody('b.md'))
  })

  test('a keyboard jump to a row that never mounted does not block a later restore', () => {
    const many = Array.from({ length: 300 }, (_, i) =>
      fileEntry(`n${String(i).padStart(3, '0')}.md`),
    )
    const [a, b] = many
    const list = (entries: ListEntry[]) => (
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
          ...withHref,
        }}
      >
        <FileList entries={entries} />
      </FileListProvider>
    )
    const { rerender } = renderList(many, withHref)
    rowBody('n000.md').focus()
    act(() => {
      fireEvent.keyDown(rowBody('n000.md'), { key: 'End' })
      rerender(list([a, b]))
    })
    rowBody('n000.md').focus()
    rerender(list([b]))

    expect(document.activeElement).toBe(rowBody('n001.md'))
  })

  test('deleting the last row falls back to the row before it', () => {
    const a = fileEntry('a.md')
    const b = fileEntry('b.md')
    const { rerender } = renderList([a, b], withHref)

    rowBody('b.md').focus()
    rerender(
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
          ...withHref,
        }}
      >
        <FileList entries={[a]} />
      </FileListProvider>,
    )

    expect(document.activeElement).toBe(rowBody('a.md'))
  })

  test('leaving a rename puts focus back on the row, not on the body', () => {
    const entry = fileEntry('a.md')
    const editing = {
      selected: new Set<string>(),
      selecting: false,
      onOpen: () => {},
      getActions: () => [],
      onSubmitRename: () => {},
      onCancelRename: () => {},
      ...withHref,
    }
    const { rerender } = render(
      <FileListProvider value={{ ...editing, editingKey: entryKey(entry) }}>
        <FileList entries={[entry]} />
      </FileListProvider>,
      { wrapper: TestRowSheetProvider },
    )

    screen.getByRole('textbox').focus()
    rerender(
      <FileListProvider value={{ ...editing, editingKey: null }}>
        <FileList entries={[entry]} />
      </FileListProvider>,
    )

    expect(document.activeElement).toBe(rowBody('a.md'))
  })

  test('leaves focus alone when it never belonged to the list', () => {
    const a = fileEntry('a.md')
    const b = fileEntry('b.md')
    const outside = document.createElement('button')
    document.body.append(outside)
    const { rerender } = renderList([a, b], withHref)

    outside.focus()
    rerender(
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
          ...withHref,
        }}
      >
        <FileList entries={[b]} />
      </FileListProvider>,
    )

    expect(document.activeElement).toBe(outside)
    outside.remove()
  })
})
