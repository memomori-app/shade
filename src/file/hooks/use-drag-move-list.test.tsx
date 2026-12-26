import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { FileList } from '@memomori-app/shade/file/components/organisms/file-list'
import { useDragMove } from '@memomori-app/shade/file/hooks/use-drag-move'
import { FileListProvider } from '@memomori-app/shade/file/state/contexts/file-list-context'
import { type ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'
import { TestRowSheetProvider } from '@memomori-app/shade/file/test-fixtures/row-sheet'

function rowFor(fileName: string) {
  return screen.getByText(getBaseName(fileName))
}

const NO_SELECTION: Set<string> = new Set()

describe('FileList drag-to-move', () => {
  const noActions = () => []

  function DragMoveList({
    entries,
    onMove,
  }: {
    entries: ListEntry[]
    onMove: (sources: ListEntry[], target: ListEntry) => void
  }) {
    const dragMove = useDragMove({ entries, selected: NO_SELECTION, onMove })
    return (
      <FileListProvider
        value={{
          selected: NO_SELECTION,
          selecting: false,
          onOpen: () => {},
          getActions: noActions,
          ...dragMove,
        }}
      >
        <FileList entries={entries} />
      </FileListProvider>
    )
  }

  function rowContainer(fileName: string) {
    return rowFor(fileName).closest('[data-row-index]') as HTMLElement
  }

  test('a row dragged onto a directory row moves into it', () => {
    const file = fileEntry('a.md')
    const directory = directoryEntryFixture('docs')
    const onMove = vi.fn()
    render(<DragMoveList entries={[directory, file]} onMove={onMove} />, {
      wrapper: TestRowSheetProvider,
    })

    const dataTransfer = new DataTransfer()
    fireEvent.dragStart(rowContainer('a.md'), { dataTransfer })

    const moving = new DataTransfer()
    Object.defineProperty(moving, 'types', {
      value: ['application/x-shade-move'],
    })
    const target = rowContainer('docs')
    const claimed = !fireEvent.dragOver(target, { dataTransfer: moving })
    expect(claimed).toBe(true)
    expect(target.className).toContain('ring-2')
    expect(rowContainer('a.md').className).toContain('opacity-50')

    fireEvent.drop(target, { dataTransfer: moving })
    expect(onMove).toHaveBeenCalledWith([file], directory)
  })

  test('a drop moves the entries as the listing now has them, leaving out any that left it mid-drag', () => {
    const directory = directoryEntryFixture('docs')
    const a = fileEntry('a.md')
    const b = fileEntry('b.md')
    const onMove = vi.fn()
    const view = render(
      <DragMoveList entries={[directory, a, b]} onMove={onMove} />,
      { wrapper: TestRowSheetProvider },
    )
    fireEvent.dragStart(rowContainer('a.md'), {
      dataTransfer: new DataTransfer(),
    })

    const renamed = { ...a, path: 'a2.md' }
    view.rerender(
      <DragMoveList entries={[directory, renamed, b]} onMove={onMove} />,
    )
    const moving = new DataTransfer()
    Object.defineProperty(moving, 'types', {
      value: ['application/x-shade-move'],
    })
    fireEvent.drop(rowContainer('docs'), { dataTransfer: moving })
    expect(onMove).toHaveBeenCalledWith([renamed], directory)

    onMove.mockClear()
    fireEvent.dragStart(rowContainer('b.md'), {
      dataTransfer: new DataTransfer(),
    })
    view.rerender(
      <DragMoveList entries={[directory, renamed]} onMove={onMove} />,
    )
    fireEvent.drop(rowContainer('docs'), { dataTransfer: moving })
    expect(onMove).not.toHaveBeenCalled()
  })

  test('the highlight leaves the row the drag left', () => {
    const file = fileEntry('a.md')
    const onMove = vi.fn()
    render(
      <DragMoveList
        entries={[directoryEntryFixture('docs'), file]}
        onMove={onMove}
      />,
      { wrapper: TestRowSheetProvider },
    )

    const dataTransfer = new DataTransfer()
    fireEvent.dragStart(rowContainer('a.md'), { dataTransfer })
    const target = rowContainer('docs')
    fireEvent.dragOver(target, { dataTransfer })
    fireEvent.dragLeave(target, { dataTransfer, relatedTarget: document.body })

    expect(target.className).not.toContain('ring-2')
  })
})
