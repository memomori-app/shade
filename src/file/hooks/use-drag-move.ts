import { useEffect, useState } from 'react'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { parentDirectoryPath } from '@memomori-app/shade/core/utils/path'
import {
  entryKey,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import type {
  FileListDragState,
  RowDragHandlers,
  RowDropHandlers,
} from '@memomori-app/shade/file/state/contexts/file-list-context'

const DRAG_MIME = 'application/x-shade-move'

const NO_DRAG: FileListDragState = {
  draggingKeys: new Set(),
  dropTargetKey: null,
}

export type UseDragMove<Entry extends ListEntry> = {
  dragState: FileListDragState
  getRowDrag: (entry: Entry) => RowDragHandlers | undefined
  getRowDrop: (entry: Entry) => RowDropHandlers | undefined
}

function isSelfOrDescendant(source: ListEntry, target: ListEntry): boolean {
  if (!isDirectoryEntry(source)) return false
  if (source.id === target.id) return true
  return (
    target.path === source.path || target.path.startsWith(`${source.path}/`)
  )
}

function canDrop(sources: ListEntry[], target: ListEntry): boolean {
  if (sources.some((source) => isSelfOrDescendant(source, target))) return false
  return sources.some(
    (source) => (parentDirectoryPath(source.path) ?? '') !== target.path,
  )
}

export function useDragMove<Entry extends ListEntry>({
  entries,
  selected,
  onMove,
}: {
  entries: Entry[]
  selected: Set<string>
  onMove: (sources: Entry[], target: Entry) => void
}): UseDragMove<Entry> {
  const isCompact = useIsCompact()
  const [dragging, setDragging] = useState<Entry[]>([])
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null)
  const latest = useLatest({ dragging, entries, selected, onMove })
  const active = dragging.length > 0

  function endDrag() {
    setDragging([])
    setDropTargetKey(null)
  }

  useEffect(() => {
    if (!active) return
    window.addEventListener('drop', endDrag)
    return () => window.removeEventListener('drop', endDrag)
  }, [active])

  if (isCompact) {
    return {
      dragState: NO_DRAG,
      getRowDrag: () => undefined,
      getRowDrop: () => undefined,
    }
  }

  function dragSources(next: Entry): Entry[] {
    const { entries, selected } = latest.current
    if (!selected.has(entryKey(next))) return [next]
    return entries.filter((entry) => selected.has(entryKey(entry)))
  }

  function stillListed(sources: Entry[]): Entry[] {
    const keys = new Set(sources.map(entryKey))
    return latest.current.entries.filter((entry) => keys.has(entryKey(entry)))
  }

  function getRowDrag(entry: Entry): RowDragHandlers {
    return {
      draggable: true,
      onDragStart: (e) => {
        const sources = dragSources(entry)
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData(DRAG_MIME, sources.map(entryKey).join(','))
        e.target.addEventListener('dragend', endDrag, { once: true })
        setDragging(sources)
      },
      onDragEnd: endDrag,
    }
  }

  function getRowDrop(target: Entry): RowDropHandlers | undefined {
    if (!isDirectoryEntry(target)) return undefined
    const key = entryKey(target)
    const accepts = (e: React.DragEvent) =>
      latest.current.dragging.length > 0 &&
      Array.from(e.dataTransfer.types).includes(DRAG_MIME) &&
      canDrop(latest.current.dragging, target)

    return {
      onDragOver: (e) => {
        if (!accepts(e)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        setDropTargetKey(key)
      },
      onDragLeave: (e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setDropTargetKey((current) => (current === key ? null : current))
      },
      onDrop: (e) => {
        if (!accepts(e)) return
        e.preventDefault()
        const sources = stillListed(latest.current.dragging)
        if (sources.length > 0) latest.current.onMove(sources, target)
        endDrag()
      },
    }
  }

  return {
    dragState: { draggingKeys: new Set(dragging.map(entryKey)), dropTargetKey },
    getRowDrag,
    getRowDrop,
  }
}
