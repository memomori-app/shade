import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { useDragMove } from '@memomori-app/shade/file/hooks/use-drag-move'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

let compact = false

vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => compact,
  useIsTouchDevice: () => false,
}))

afterEach(() => {
  cleanup()
  compact = false
})

const work = directoryEntryFixture('work', { path: 'work' })
const workNotes = directoryEntryFixture('notes', { path: 'work/notes' })
const archive = directoryEntryFixture('archive', { path: 'archive' })
const rootFile = fileEntry('a.md')
const workFile = fileEntry('work/b.md')

const entries: ListEntry[] = [work, workNotes, archive, rootFile, workFile]

function setup(selected: string[] = []) {
  const onMove = vi.fn()
  const { result } = renderHook(() =>
    useDragMove({ entries, selected: new Set(selected), onMove }),
  )
  return { result, onMove }
}

function dragEvent({
  types = ['application/x-shade-move'],
  target = document.createElement('div'),
}: { types?: string[]; target?: EventTarget } = {}) {
  return {
    preventDefault: vi.fn(),
    target,
    dataTransfer: {
      effectAllowed: '',
      dropEffect: '',
      types,
      setData: vi.fn(),
    },
  } as unknown as React.DragEvent
}

function isDragging(
  result: { current: ReturnType<typeof useDragMove> },
  entry: ListEntry,
) {
  return result.current.dragState.draggingKeys.has(entryKey(entry))
}

function isDropTarget(
  result: { current: ReturnType<typeof useDragMove> },
  entry: ListEntry,
) {
  return result.current.dragState.dropTargetKey === entryKey(entry)
}

function startDrag(
  result: { current: ReturnType<typeof useDragMove> },
  entry: ListEntry,
) {
  const handlers = result.current.getRowDrag(entry)!
  act(() => handlers.onDragStart(dragEvent()))
}

describe('useDragMove drop targets', () => {
  test('only directories are drop targets', () => {
    const { result } = setup()
    expect(result.current.getRowDrop(archive)).toBeDefined()
    expect(result.current.getRowDrop(rootFile)).toBeUndefined()
  })

  test.each([
    { source: work, target: work, why: 'a directory into itself' },
    { source: work, target: workNotes, why: 'a directory into its subtree' },
    { source: workFile, target: work, why: 'an entry into its own directory' },
  ])(
    '$why is refused: no highlight, no claimed event, no move',
    ({ source, target }) => {
      const { result, onMove } = setup()
      startDrag(result, source)

      const over = dragEvent()
      act(() => result.current.getRowDrop(target)!.onDragOver(over))
      act(() => result.current.getRowDrop(target)!.onDrop(dragEvent()))

      expect(isDropTarget(result, target)).toBe(false)
      expect(over.preventDefault).not.toHaveBeenCalled()
      expect(over.dataTransfer.dropEffect).toBe('')
      expect(onMove).not.toHaveBeenCalled()
    },
  )

  test.each([
    { source: rootFile, target: work },
    { source: workNotes, target: archive },
  ])(
    'a legal drop reports the sources and the target',
    ({ source, target }) => {
      const { result, onMove } = setup()
      startDrag(result, source)

      act(() => result.current.getRowDrop(target)!.onDrop(dragEvent()))

      expect(onMove).toHaveBeenCalledWith([source], target)
    },
  )
})

describe('useDragMove drag sources', () => {
  test('dragging a checked row carries the whole checked set', () => {
    const { result, onMove } = setup([entryKey(rootFile), entryKey(workNotes)])
    startDrag(result, rootFile)

    act(() => result.current.getRowDrop(archive)!.onDrop(dragEvent()))

    expect(onMove).toHaveBeenCalledWith([workNotes, rootFile], archive)
  })

  test('dragging an unchecked row carries only that row', () => {
    const { result, onMove } = setup([entryKey(workNotes)])
    startDrag(result, rootFile)

    act(() => result.current.getRowDrop(archive)!.onDrop(dragEvent()))

    expect(onMove).toHaveBeenCalledWith([rootFile], archive)
  })

  test('every dragged row is dimmed, not just the grabbed one', () => {
    const { result } = setup([entryKey(rootFile), entryKey(workNotes)])
    startDrag(result, rootFile)

    expect(isDragging(result, rootFile)).toBe(true)
    expect(isDragging(result, workNotes)).toBe(true)
    expect(isDragging(result, workFile)).toBe(false)
  })

  test('ending a drag clears the dragging state', () => {
    const { result } = setup()
    startDrag(result, rootFile)
    expect(isDragging(result, rootFile)).toBe(true)

    act(() => result.current.getRowDrag(rootFile)!.onDragEnd(dragEvent()))
    expect(isDragging(result, rootFile)).toBe(false)
  })

  test('a drag ends even when the virtualized list unmounted its source row', () => {
    const { result } = setup()
    const row = document.createElement('div')
    act(() =>
      result.current
        .getRowDrag(rootFile)!
        .onDragStart(dragEvent({ target: row })),
    )

    act(() => {
      row.dispatchEvent(new Event('dragend'))
    })

    expect(isDragging(result, rootFile)).toBe(false)
  })

  test('a drop anywhere in the page ends the drag', () => {
    const { result } = setup()
    startDrag(result, rootFile)

    act(() => {
      document.body.dispatchEvent(new Event('drop', { bubbles: true }))
    })

    expect(isDragging(result, rootFile)).toBe(false)
  })

  test('a file dragged in from outside never moves the rows of a drag that did not end', () => {
    const { result, onMove } = setup()
    startDrag(result, rootFile)

    const over = dragEvent({ types: ['Files'] })
    act(() => result.current.getRowDrop(work)!.onDragOver(over))
    act(() =>
      result.current.getRowDrop(work)!.onDrop(dragEvent({ types: ['Files'] })),
    )

    expect(over.preventDefault).not.toHaveBeenCalled()
    expect(onMove).not.toHaveBeenCalled()
  })
})
function leaveEvent(intoOwnChild: boolean) {
  const currentTarget = document.createElement('div')
  const child = document.createElement('span')
  currentTarget.appendChild(child)
  return {
    currentTarget,
    relatedTarget: intoOwnChild ? child : document.body,
    preventDefault: vi.fn(),
  } as unknown as React.DragEvent
}

describe('useDragMove hover highlight', () => {
  test('a legal hover claims the event and asks for a move cursor', () => {
    const { result } = setup()
    startDrag(result, rootFile)

    const event = dragEvent()
    act(() => result.current.getRowDrop(work)!.onDragOver(event))

    expect(event.preventDefault).toHaveBeenCalled()
    expect(event.dataTransfer.dropEffect).toBe('move')
  })

  test('nothing is a drop target when no drag is in progress', () => {
    const { result, onMove } = setup()

    expect(isDropTarget(result, work)).toBe(false)
    act(() => result.current.getRowDrop(work)!.onDrop(dragEvent()))
    expect(onMove).not.toHaveBeenCalled()
  })

  test('moving onto a nested child keeps the row highlighted', () => {
    const { result } = setup()
    startDrag(result, rootFile)
    act(() => result.current.getRowDrop(work)!.onDragOver(dragEvent()))

    act(() => result.current.getRowDrop(work)!.onDragLeave(leaveEvent(true)))

    expect(isDropTarget(result, work)).toBe(true)
  })

  test('leaving the row for good drops the highlight', () => {
    const { result } = setup()
    startDrag(result, rootFile)
    act(() => result.current.getRowDrop(work)!.onDragOver(dragEvent()))

    act(() => result.current.getRowDrop(work)!.onDragLeave(leaveEvent(false)))

    expect(isDropTarget(result, work)).toBe(false)
  })

  test('only the hovered directory is highlighted, following the pointer', () => {
    const { result } = setup()
    startDrag(result, rootFile)

    act(() => result.current.getRowDrop(work)!.onDragOver(dragEvent()))
    act(() => result.current.getRowDrop(archive)!.onDragOver(dragEvent()))

    expect(isDropTarget(result, work)).toBe(false)
    expect(isDropTarget(result, archive)).toBe(true)
  })
})

describe('useDragMove multi-selection', () => {
  test('a mixed set moves as long as one member changes directory', () => {
    const { result, onMove } = setup([entryKey(rootFile), entryKey(workFile)])
    startDrag(result, rootFile)

    act(() => result.current.getRowDrop(work)!.onDrop(dragEvent()))

    expect(onMove).toHaveBeenCalledWith([rootFile, workFile], work)
  })

  test('a set containing the target directory cannot move into it', () => {
    const { result, onMove } = setup([entryKey(rootFile), entryKey(work)])
    startDrag(result, rootFile)

    act(() => result.current.getRowDrop(work)!.onDrop(dragEvent()))

    expect(onMove).not.toHaveBeenCalled()
  })

  test('the dragged keys ride along on the dataTransfer', () => {
    const { result } = setup([entryKey(rootFile), entryKey(workNotes)])
    const event = dragEvent()
    act(() => result.current.getRowDrag(rootFile)!.onDragStart(event))

    expect(event.dataTransfer.effectAllowed).toBe('move')
    expect(event.dataTransfer.setData).toHaveBeenCalledWith(
      'application/x-shade-move',
      `${entryKey(workNotes)},${entryKey(rootFile)}`,
    )
  })
})

describe('useDragMove on compact viewports', () => {
  test('drag-to-move is off entirely', () => {
    compact = true
    const { result } = setup()

    expect(result.current.getRowDrag(rootFile)).toBeUndefined()
    expect(result.current.getRowDrop(work)).toBeUndefined()
  })
})
