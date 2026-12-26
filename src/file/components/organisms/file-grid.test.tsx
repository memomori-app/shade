import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, onTestFinished, test, vi } from 'vitest'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { FileGrid } from '@memomori-app/shade/file/components/organisms/file-grid'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  entryKey,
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

function renderGrid(
  entries: ListEntry[],
  overrides: Partial<FileListContextValue> = {},
  onColumnsChange?: (columns: number) => void,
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
      <FileGrid entries={entries} onColumnsChange={onColumnsChange} />
    </FileListProvider>,
    { wrapper: TestRowSheetProvider },
  )
}

describe('FileGrid cards', () => {
  test('a grid render with the same entries leaves its cards alone', () => {
    const entries = [fileEntry('a.md'), fileEntry('b.md')]
    const getEntryHref = vi.fn(() => undefined)
    const value: FileListContextValue = {
      selected: new Set(),
      selecting: false,
      onOpen: () => {},
      getActions: () => [],
      getEntryHref,
    }
    const grid = () => (
      <FileListProvider value={value}>
        <FileGrid entries={entries} />
      </FileListProvider>
    )
    const { rerender } = render(grid(), { wrapper: TestRowSheetProvider })
    getEntryHref.mockClear()

    rerender(grid())

    expect(getEntryHref).not.toHaveBeenCalled()
  })

  test('optimistic names update file and directory cards while opening their confirmed paths', () => {
    const file = fileEntry('work/notes.md')
    const blob = fileEntry('work/image.png')
    const directory = directoryEntryFixture('work')
    const onOpen = vi.fn()
    renderGrid([file, blob, directory], {
      renameNames: new Map([
        [file.id, 'renamed.md'],
        [blob.id, 'renamed.png'],
        [directory.id, 'papers'],
      ]),
      onOpen,
    })

    fireEvent.click(screen.getByText('renamed.md'))
    fireEvent.click(screen.getByText('renamed.png'))
    fireEvent.click(screen.getByText('papers'))

    expect(screen.queryByText('notes.md')).toBeNull()
    expect(screen.queryByText('image.png')).toBeNull()
    expect(screen.queryByText('work')).toBeNull()
    expect(onOpen.mock.calls).toEqual([[file], [blob], [directory]])
  })

  test('cmd-click opens the supplied href in a new tab instead', () => {
    const onOpen = vi.fn()
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const entry = fileEntry('a.md')
    renderGrid([entry], {
      onOpen,
      getEntryHref: (e) => (e.kind === 'file' ? `/f/${e.id}` : undefined),
    })

    fireEvent.click(rowFor('a.md'), { metaKey: true })

    expect(open).toHaveBeenCalledWith(`/f/${entry.id}`, '_blank', 'noopener')
    expect(onOpen).not.toHaveBeenCalled()
    open.mockRestore()
  })

  test('a card click selects instead of opening while a selection is active', () => {
    const onToggleSelect = vi.fn()
    const onOpen = vi.fn()
    const entry = fileEntry('a.md')
    renderGrid([entry], { onToggleSelect, onOpen, selecting: true })

    fireEvent.click(rowFor('a.md'))

    expect(onToggleSelect).toHaveBeenCalledWith(entry)
    expect(onOpen).not.toHaveBeenCalled()
  })

  test('shift-clicking a card while selecting extends the range', () => {
    const onToggleSelect = vi.fn()
    const onShiftToggleSelect = vi.fn()
    const entry = fileEntry('b.md')
    renderGrid([fileEntry('a.md'), entry], {
      selecting: true,
      onToggleSelect,
      onShiftToggleSelect,
    })

    fireEvent.click(rowFor('b.md'), { shiftKey: true })

    expect(onShiftToggleSelect).toHaveBeenCalledWith(entry)
    expect(onToggleSelect).not.toHaveBeenCalled()
  })

  test('shift-clicking the card checkbox extends the range too', () => {
    const onToggleSelect = vi.fn()
    const onShiftToggleSelect = vi.fn()
    const entry = fileEntry('b.md')
    renderGrid([fileEntry('a.md'), entry], {
      onToggleSelect,
      onShiftToggleSelect,
    })

    fireEvent.click(screen.getAllByRole('checkbox')[1], { shiftKey: true })

    expect(onShiftToggleSelect).toHaveBeenCalledWith(entry)
    expect(onToggleSelect).not.toHaveBeenCalled()
  })

  test('the checkbox selects without opening the entry', () => {
    const onToggleSelect = vi.fn()
    const onOpen = vi.fn()
    const entry = fileEntry('a.md')
    renderGrid([entry], { onToggleSelect, onOpen })

    fireEvent.click(screen.getByRole('checkbox'))

    expect(onToggleSelect).toHaveBeenCalledWith(entry)
    expect(onOpen).not.toHaveBeenCalled()
  })
})

describe('FileGrid context menu', () => {
  test('right-clicking a card runs that card action', () => {
    const onDelete = vi.fn()
    const entry = fileEntry('a.md')
    renderGrid([entry], {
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

  test('a card with no actions has no context menu', () => {
    renderGrid([fileEntry('a.md')])

    fireEvent.contextMenu(rowFor('a.md'))

    expect(screen.queryByRole('menuitem')).toBeNull()
  })
})

describe('FileGrid renaming', () => {
  test('renames a file by its stem and puts the extension back', () => {
    const onSubmitRename = vi.fn()
    const entry = fileEntry('photo.png')
    renderGrid([entry], {
      editingKey: `file:${entry.id}`,
      onSubmitRename,
      onCancelRename: () => {},
    })

    const input = screen.getByDisplayValue('photo')
    fireEvent.change(input, { target: { value: 'holiday' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmitRename).toHaveBeenCalledWith(entry, 'holiday.png')
  })

  test('renames a directory using its whole name', () => {
    const onSubmitRename = vi.fn()
    const entry = directoryEntryFixture('docs')
    renderGrid([entry], {
      editingKey: `directory:${entry.id}`,
      onSubmitRename,
      onCancelRename: () => {},
    })

    const input = screen.getByDisplayValue('docs')
    fireEvent.change(input, { target: { value: 'archive' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmitRename).toHaveBeenCalledWith(entry, 'archive')
  })

  test('clicking the card being renamed does not open it', () => {
    const onOpen = vi.fn()
    const entry = fileEntry('a.md')
    renderGrid([entry], {
      editingKey: `file:${entry.id}`,
      onOpen,
      onSubmitRename: () => {},
      onCancelRename: () => {},
    })

    fireEvent.click(screen.getByDisplayValue('a'))

    expect(onOpen).not.toHaveBeenCalled()
  })

  test('only the card being edited swaps in an input', () => {
    const dir = directoryEntryFixture('docs')
    renderGrid([dir, fileEntry('a.md')], {
      editingKey: `directory:${dir.id}`,
      onSubmitRename: () => {},
      onCancelRename: () => {},
    })

    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(screen.getByDisplayValue('docs')).toBeDefined()
  })
})

describe('FileGrid windowing', () => {
  test('renders every card when the layout cannot be resolved', () => {
    const entries = Array.from({ length: 25 }, (_, i) =>
      fileEntry(`note-${i}.md`),
    )
    renderGrid(entries)

    expect(rowFor('note-0.md')).toBeDefined()
    expect(rowFor('note-24.md')).toBeDefined()
  })

  test('keys a virtual row by its first entry, not its index', () => {
    const entries = [fileEntry('a.md'), fileEntry('b.md')]
    renderGrid(entries)

    expect(virtualRowsOptions.current?.getItemKey?.(1)).toBe(
      entryKey(entries[1]),
    )
  })
})

describe('FileGrid resizing', () => {
  test('rows out of sight take the new card size when only the width changes', async () => {
    const style = document.createElement('style')
    style.textContent =
      'body>div{overflow-y:auto;height:300px;width:300px}[data-file-grid]{display:grid;grid-template-columns:repeat(3,1fr)!important}'
    document.head.append(style)
    onTestFinished(() => style.remove())
    const { container } = renderGrid(
      Array.from({ length: 600 }, (_, i) => fileEntry(`note-${i}.md`)),
    )
    const height = () =>
      Number.parseFloat(
        container.querySelector<HTMLElement>('[data-file-grid]')?.parentElement
          ?.style.height || '0',
      )
    await vi.waitFor(() => expect(height()).toBeGreaterThan(0), { interval: 1 })
    const before = height()

    container.style.width = '900px'

    await vi.waitFor(() => expect(height()).toBeGreaterThan(before * 1.5), {
      interval: 1,
    })
  })

  test('keeps the same row keys until its entries or columns change', () => {
    const entries = [fileEntry('a.md'), fileEntry('b.md')]
    const grid = () => (
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
        }}
      >
        <FileGrid entries={entries} />
      </FileListProvider>
    )
    const { rerender } = render(grid(), {
      wrapper: TestRowSheetProvider,
    })
    const before = virtualRowsOptions.current?.getItemKey

    rerender(grid())
    expect(virtualRowsOptions.current?.getItemKey).toBe(before)
  })
})

describe('FileGrid preview', () => {
  test('scrolls to the previewed card when another file is previewed', async () => {
    const style = document.createElement('style')
    style.textContent =
      'body>div{position:relative;overflow-y:auto;height:500px;width:300px}[data-file-grid]{display:grid;grid-template-columns:repeat(3,1fr)!important}[data-index]{position:absolute;top:0}'
    document.head.append(style)
    onTestFinished(() => style.remove())
    const entries = Array.from({ length: 600 }, (_, i) =>
      fileEntry(`note-${i}.md`),
    )
    const grid = (previewId: string) => (
      <FileListProvider
        value={{
          selected: new Set(),
          selecting: false,
          previewId,
          onOpen: () => {},
          getActions: () => [],
        }}
      >
        <FileGrid entries={entries} />
      </FileListProvider>
    )
    const { container, rerender } = render(grid(entries[0].id), {
      wrapper: TestRowSheetProvider,
    })
    await vi.waitFor(
      () => expect(container.querySelector('[data-index]')).not.toBeNull(),
      { interval: 1 },
    )
    const inView = (index: number) => {
      const row = container.querySelector(
        `[data-index="${Math.floor(index / 3)}"]`,
      )
      if (!row) return false
      const pane = container.getBoundingClientRect()
      const { top, bottom } = row.getBoundingClientRect()
      return top >= pane.top - 1 && bottom <= pane.bottom + 1
    }

    for (const index of [6, 300, 297, 0]) {
      rerender(grid(entries[index].id))
      await vi.waitFor(() => expect(inView(index)).toBe(true), { interval: 1 })
    }
  })
})

describe('FileGrid column reporting', () => {
  test('a windowed grid still follows a resize', async () => {
    const style = document.createElement('style')
    style.textContent =
      'body>div{overflow-y:auto;height:300px;width:350px}[data-file-grid]{display:grid;grid-template-columns:repeat(auto-fill,100px)!important}'
    document.head.append(style)
    onTestFinished(() => style.remove())
    const onColumnsChange = vi.fn()
    const { container } = renderGrid(
      Array.from({ length: 200 }, (_, i) => fileEntry(`note-${i}.md`)),
      {},
      onColumnsChange,
    )
    const rows = () => container.querySelectorAll('[data-index]').length
    await vi.waitFor(() => expect(rows()).toBeGreaterThan(0), { interval: 1 })

    container.style.width = '550px'

    await vi.waitFor(
      () => expect(onColumnsChange).toHaveBeenLastCalledWith(5),
      {
        interval: 1,
      },
    )
    expect(rows()).toBeGreaterThan(0)
    expect(screen.queryByText('note-199.md')).toBeNull()
  })

  test('reports the measured column count to its caller', async () => {
    const style = document.createElement('style')
    style.textContent =
      '[data-file-grid]{display:grid;width:600px;grid-template-columns:1fr 1fr 1fr!important}'
    document.head.append(style)
    const onColumnsChange = vi.fn()
    renderGrid([fileEntry('a.md'), fileEntry('b.md')], {}, onColumnsChange)

    await vi.waitFor(() => expect(onColumnsChange).toHaveBeenCalledWith(3), {
      interval: 1,
    })
    style.remove()
  })
})
