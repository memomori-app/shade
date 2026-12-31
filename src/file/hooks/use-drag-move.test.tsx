import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest'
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
  document.body.replaceChildren()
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
    useDragMove({
      listing: '',
      entries,
      selected: new Set(selected),
      onMove,
    }),
  )
  return { result, onMove }
}

function startEvent(target: EventTarget = document.createElement('div')) {
  return {
    target,
    dataTransfer: { effectAllowed: '', setData: vi.fn() },
  } as unknown as React.DragEvent
}

function folder(entry: ListEntry) {
  const node = document.body.appendChild(document.createElement('div'))
  node.dataset.dropDirectory = entry.path
  return node
}

function fire(
  type: string,
  target: HTMLElement,
  types = ['application/x-shade-move'],
) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'dataTransfer', {
    value: { types, dropEffect: '' },
  })
  act(() => void target.dispatchEvent(event))
  return event as DragEvent
}

const marked = (node: HTMLElement) => node.hasAttribute('data-drop-active')

type Result = { current: ReturnType<typeof useDragMove> }

function isDragging(result: Result, entry: ListEntry) {
  return result.current.draggingKeys.has(entryKey(entry))
}

function startDrag(result: Result, entry: ListEntry) {
  act(() => result.current.getRowDrag(entry)!.onDragStart(startEvent()))
}

describe('useDragMove drop targets', () => {
  test.each([
    { source: work, target: work, why: 'a directory into itself' },
    { source: work, target: workNotes, why: 'a directory into its subtree' },
    { source: workFile, target: work, why: 'an entry into its own directory' },
  ])(
    '$why is refused: no highlight, no claimed event, no move',
    ({ source, target }) => {
      const { result, onMove } = setup()
      startDrag(result, source)

      const node = folder(target)
      const over = fire('dragover', node)
      expect(marked(node)).toBe(false)
      expect(over.defaultPrevented).toBe(false)
      expect(over.dataTransfer?.dropEffect).toBe('')

      fire('drop', node)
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

      fire('drop', folder(target))

      expect(onMove).toHaveBeenCalledWith([source], target.path)
    },
  )
})

describe('useDragMove drag sources', () => {
  test('dragging a checked row carries the whole checked set', () => {
    const { result, onMove } = setup([entryKey(rootFile), entryKey(workNotes)])
    startDrag(result, rootFile)

    fire('drop', folder(archive))

    expect(onMove).toHaveBeenCalledWith([workNotes, rootFile], archive.path)
  })

  test('dragging an unchecked row carries only that row', () => {
    const { result, onMove } = setup([entryKey(workNotes)])
    startDrag(result, rootFile)

    fire('drop', folder(archive))

    expect(onMove).toHaveBeenCalledWith([rootFile], archive.path)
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

    act(() => result.current.getRowDrag(rootFile)!.onDragEnd(startEvent()))
    expect(isDragging(result, rootFile)).toBe(false)
  })

  test('a drag ends even when the virtualized list unmounted its source row', () => {
    const { result } = setup()
    const row = document.createElement('div')
    act(() => result.current.getRowDrag(rootFile)!.onDragStart(startEvent(row)))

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

    const node = folder(work)
    const over = fire('dragover', node, ['Files'])
    fire('drop', node, ['Files'])

    expect(over.defaultPrevented).toBe(false)
    expect(onMove).not.toHaveBeenCalled()
  })
})

describe('useDragMove hover highlight', () => {
  test('a legal hover claims the event and asks for a move cursor', () => {
    const { result } = setup()
    startDrag(result, rootFile)

    const event = fire('dragover', folder(work))

    expect(event.defaultPrevented).toBe(true)
    expect(event.dataTransfer?.dropEffect).toBe('move')
    expect(result.current.target?.directory).toBe('work')
  })

  test('nothing is a drop target when no drag is in progress', () => {
    const { onMove } = setup()
    const node = folder(work)

    fire('dragover', node)
    fire('drop', node)

    expect(marked(node)).toBe(false)
    expect(onMove).not.toHaveBeenCalled()
  })

  test('only the hovered directory is highlighted, following the pointer', () => {
    const { result } = setup()
    startDrag(result, rootFile)
    const from = folder(work)
    const to = folder(archive)

    fire('dragover', from)
    fire('dragover', to)

    expect(marked(from)).toBe(false)
    expect(marked(to)).toBe(true)
  })

  test('leaving the page drops the highlight', () => {
    const { result } = setup()
    startDrag(result, rootFile)
    const node = folder(work)

    fire('dragover', node)
    fire('dragleave', node)

    expect(marked(node)).toBe(false)
  })
})

describe('useDragMove across listings', () => {
  test('entries still move after a held folder replaced the listing with an empty one', () => {
    const onMove = vi.fn()
    const { result, rerender } = renderHook(
      ({ listing, entries }: { listing: string; entries: ListEntry[] }) =>
        useDragMove({ listing, entries, selected: new Set(), onMove }),
      { initialProps: { listing: '', entries } },
    )
    startDrag(result, rootFile)

    rerender({ listing: 'archive', entries: [] })
    fire('drop', folder(archive))

    expect(onMove).toHaveBeenCalledWith([rootFile], 'archive')
  })
})

test('holding a folder over itself does not open it, but another folder opens', () => {
  vi.useFakeTimers()
  onTestFinished(() => void vi.useRealTimers())
  const onOpenDirectory = vi.fn()
  const { result } = renderHook(() =>
    useDragMove({
      listing: '',
      entries,
      selected: new Set(),
      onMove: vi.fn(),
      onOpenDirectory,
    }),
  )
  startDrag(result, work)
  const hold = (entry: ListEntry) => {
    const node = folder(entry)
    node.dataset.dropOpen = ''
    fire('dragover', node)
    act(() => void vi.advanceTimersByTime(1000))
  }

  hold(work)
  expect(onOpenDirectory).not.toHaveBeenCalled()
  hold(archive)
  expect(onOpenDirectory).toHaveBeenCalledWith('archive')
})

describe('useDragMove multi-selection', () => {
  test('a mixed set moves as long as one member changes directory', () => {
    const { result, onMove } = setup([entryKey(rootFile), entryKey(workFile)])
    startDrag(result, rootFile)

    fire('drop', folder(work))

    expect(onMove).toHaveBeenCalledWith([rootFile, workFile], work.path)
  })

  test('a set containing the target directory cannot move into it', () => {
    const { result, onMove } = setup([entryKey(rootFile), entryKey(work)])
    startDrag(result, rootFile)

    fire('drop', folder(work))

    expect(onMove).not.toHaveBeenCalled()
  })

  test('the dragged keys ride along on the dataTransfer', () => {
    const { result } = setup([entryKey(rootFile), entryKey(workNotes)])
    const event = startEvent()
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
  })
})
