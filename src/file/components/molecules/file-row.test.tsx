import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { Pencil, Trash2 } from 'lucide-react'
import { FileRow } from '@memomori-app/shade/file/components/molecules/file-row'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import { DELETED_COLUMN } from '@memomori-app/shade/file/test-fixtures/deleted-column'
import { entryKey } from '@memomori-app/shade/file/state/domain/list-entry'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'
import '../../../../.storybook/styles.css'
import { TestRowSheetProvider } from '@memomori-app/shade/file/test-fixtures/row-sheet'

const entry = fileEntry('notes.md')

function actions(onDelete = () => {}): MenuAction[] {
  return [
    {
      key: 'edit',
      label: 'Rename',
      icon: <Pencil size={16} />,
      onClick: () => {},
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <Trash2 size={16} />,
      onClick: onDelete,
    },
  ]
}

function renderRow(
  overrides: Partial<FileListContextValue> = {},
  rowEntry = entry,
) {
  const value: FileListContextValue = {
    selected: new Set(),
    selecting: false,
    onOpen: () => {},
    getActions: () => actions(),
    onStartRename: () => {},
    onSubmitRename: () => {},
    onCancelRename: () => {},
    ...overrides,
  }
  const result = render(
    <FileListProvider value={value}>
      <FileRow entry={rowEntry} />
    </FileListProvider>,
    { wrapper: TestRowSheetProvider },
  )
  return { ...result, row: result.container.firstElementChild as HTMLElement }
}

const hoverDelete = () => screen.queryByRole('button', { name: 'Delete' })

describe('FileRow hover toolbar', () => {
  test('an optimistic name updates the label and keeps the confirmed path for opening', () => {
    const onOpen = vi.fn()
    renderRow({ renameNames: new Map([[entry.id, 'renamed.md']]), onOpen })

    fireEvent.click(screen.getByText('renamed.md'))

    expect(screen.queryByText('notes.md')).toBeNull()
    expect(onOpen).toHaveBeenCalledWith(entry)
  })

  test('mounts only while the pointer is over the row', () => {
    const { row } = renderRow()
    expect(hoverDelete()).toBeNull()

    fireEvent.pointerEnter(row)
    expect(hoverDelete()).not.toBeNull()

    fireEvent.pointerLeave(row)
    expect(hoverDelete()).toBeNull()
  })

  test('mounts when focus lands inside the row', () => {
    renderRow()

    fireEvent.focus(screen.getByRole('button', { name: 'Rename' }))

    expect(hoverDelete()).not.toBeNull()
  })

  test('stays down while a preview pane is open', () => {
    const { row } = renderRow({ previewId: 'another-file' })

    fireEvent.pointerEnter(row)

    expect(hoverDelete()).toBeNull()
  })

  test('acts on this row alone while the context menu speaks for the selection', () => {
    const rowDelete = vi.fn()
    const selectionDelete = vi.fn()
    const { row } = renderRow({
      selected: new Set([entryKey(entry)]),
      selecting: true,
      onToggleSelect: () => {},
      getActions: () => actions(rowDelete),
      selectionActions: [
        {
          key: 'delete',
          label: 'Delete',
          icon: <Trash2 size={16} />,
          onClick: selectionDelete,
        },
      ],
    })

    fireEvent.pointerEnter(row)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(rowDelete).toHaveBeenCalledTimes(1)
    expect(selectionDelete).not.toHaveBeenCalled()

    fireEvent.contextMenu(screen.getByText('notes.md'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
    expect(selectionDelete).toHaveBeenCalledTimes(1)
    expect(rowDelete).toHaveBeenCalledTimes(1)
  })
})

describe('FileRow', () => {
  test('a row being renamed is not draggable', () => {
    const drag = {
      draggable: true as const,
      onDragStart: () => {},
      onDragEnd: () => {},
    }
    expect(
      renderRow({ getRowDrag: () => drag }).row.getAttribute('draggable'),
    ).toBe('true')
    cleanup()

    expect(
      renderRow({
        getRowDrag: () => drag,
        editingKey: entryKey(entry),
      }).row.getAttribute('draggable'),
    ).toBeNull()
  })

  test('the rename pencil stays mounted, invisible, while the input is up', () => {
    const { row } = renderRow({ editingKey: entryKey(entry) })

    expect(screen.getByRole('textbox')).toBeDefined()
    expect(
      row.querySelector('button[aria-label="Rename"]')?.className,
    ).toContain('invisible')
  })

  test('the rename pencil shows itself when the keyboard reaches it', () => {
    renderRow()
    const pencil = screen.getByRole('button', { name: 'Rename' })

    pencil.focus()

    expect(getComputedStyle(pencil).opacity).toBe('1')
  })

  test('says nothing for an entry the time column has no instant for', () => {
    renderRow({ columns: [DELETED_COLUMN] })

    expect(screen.getByText('—')).toBeDefined()
  })

  test('shift-click on the row body extends the selection instead of toggling one entry', () => {
    const onToggleSelect = vi.fn()
    const onShiftToggleSelect = vi.fn()
    renderRow({ selecting: true, onToggleSelect, onShiftToggleSelect })

    fireEvent.click(screen.getByText('notes.md'), { shiftKey: true })

    expect(onShiftToggleSelect).toHaveBeenCalledWith(entry)
    expect(onToggleSelect).not.toHaveBeenCalled()
  })
})

describe('FileRow location', () => {
  const nested = fileEntry('bar/baz/photography/foo.jpg')

  test('a list that shows locations names the directory after the file name', () => {
    renderRow({ showLocation: true }, nested)

    expect(screen.getByText('foo.jpg')).not.toBeNull()
    expect(screen.getByText('in bar/baz/photography')).not.toBeNull()
  })

  test('a directory listing, or a file at the root, shows no location', () => {
    renderRow({}, nested)
    expect(screen.queryByText(/^in /)).toBeNull()
    cleanup()

    renderRow({ showLocation: true })
    expect(screen.queryByText(/^in /)).toBeNull()
  })
})

describe('FileRow prefetch', () => {
  const docs = directoryEntryFixture('docs')

  function renderDirectoryRow(onPrefetch: (entry: unknown) => void) {
    const value: FileListContextValue = {
      selected: new Set(),
      selecting: false,
      onOpen: () => {},
      getActions: () => [],
      onPrefetch,
    }
    render(
      <FileListProvider value={value}>
        <FileRow entry={docs} />
      </FileListProvider>,
      { wrapper: TestRowSheetProvider },
    )
  }

  test('pressing a directory row prefetches its listing before the click lands', () => {
    const onPrefetch = vi.fn()
    renderDirectoryRow(onPrefetch)

    fireEvent.pointerDown(screen.getByText('docs'))

    expect(onPrefetch).toHaveBeenCalledWith(docs)
  })
})

describe('FileRow in a narrow list', () => {
  test('puts the time and size under the name and keeps the same row', () => {
    const { row } = renderRow({ narrow: true })
    const body = row.querySelector<HTMLElement>('[data-row-body]')!

    expect(body.style.height).toBe('56px')
    expect(screen.queryByRole('button', { name: 'Rename' })).toBeNull()
  })

  test('marks the entry that is open beside it', () => {
    const { row } = renderRow({ narrow: true, openPath: entry.path })

    expect(
      row.querySelector('[data-row-body]')!.getAttribute('aria-current'),
    ).toBe('page')
  })

  test('says how far an upload into the folder has come', () => {
    renderRow(
      { uploads: new Map([['docs', { ratio: 0.36, count: 2 }]]) },
      directoryEntryFixture('docs'),
    )

    expect(screen.getByText('Uploading 2 files · 36%')).toBeDefined()
  })

  test('only a folder in a list that takes drops is a drop target', () => {
    const docs = directoryEntryFixture('docs')
    expect(renderRow({}, docs).row.dataset.dropDirectory).toBeUndefined()
    cleanup()
    expect(
      renderRow({ takesDrops: true }, docs).row.dataset.dropDirectory,
    ).toBe('docs')
    cleanup()
    expect(
      renderRow({ takesDrops: true }).row.dataset.dropDirectory,
    ).toBeUndefined()
  })
})
