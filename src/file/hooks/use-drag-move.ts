import { useEffect, useState } from 'react'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { parentDirectoryPath } from '@memomori-app/shade/core/utils/path'
import {
  useDropTarget,
  type DropTarget,
} from '@memomori-app/shade/file/hooks/use-drop-target'
import {
  entryKey,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import type { RowDragHandlers } from '@memomori-app/shade/file/state/contexts/file-list-context'

const DRAG_MIME = 'application/x-shade-move'

const NO_KEYS: Set<string> = new Set()

export type UseDragMove<Entry extends ListEntry> = {
  draggingKeys: Set<string>
  getRowDrag: (entry: Entry) => RowDragHandlers | undefined
  target: DropTarget | null
}

function holds(source: ListEntry, directory: string): boolean {
  return (
    isDirectoryEntry(source) && `${directory}/`.startsWith(`${source.path}/`)
  )
}

function canDrop(sources: ListEntry[], directory: string): boolean {
  if (sources.some((source) => holds(source, directory))) return false
  return sources.some(
    (source) => (parentDirectoryPath(source.path) ?? '') !== directory,
  )
}

export function useDragMove<Entry extends ListEntry>({
  listing,
  entries,
  selected,
  onMove,
  onOpenDirectory,
}: {
  listing: string
  entries: Entry[]
  selected: Set<string>
  onMove: (sources: Entry[], directory: string) => void
  onOpenDirectory?: (directory: string) => void
}): UseDragMove<Entry> {
  const isCompact = useIsCompact()
  const [dragging, setDragging] = useState<{
    sources: Entry[]
    listing: string
  } | null>(null)
  const latest = useLatest({ dragging, listing, entries, selected })
  const active = dragging !== null

  function endDrag() {
    setDragging(null)
  }

  useEffect(() => {
    if (!active) return
    window.addEventListener('drop', endDrag)
    window.addEventListener('dragend', endDrag, true)
    return () => {
      window.removeEventListener('drop', endDrag)
      window.removeEventListener('dragend', endDrag, true)
    }
  }, [active])

  function stillListed(drag: NonNullable<typeof dragging>) {
    const { listing, entries } = latest.current
    const { sources } = drag
    if (listing !== drag.listing) return sources
    const keys = new Set(sources.map(entryKey))
    return entries.filter((entry) => keys.has(entryKey(entry)))
  }

  const target = useDropTarget(
    isCompact
      ? undefined
      : {
          effect: 'move',
          carries: (event) =>
            latest.current.dragging !== null &&
            event.dataTransfer?.types.includes(DRAG_MIME) === true,
          accepts: (directory) =>
            canDrop(latest.current.dragging?.sources ?? [], directory),
          onDrop: (_event, directory) => {
            const { dragging } = latest.current
            const sources = dragging ? stillListed(dragging) : []
            if (sources.length > 0) onMove(sources, directory)
            endDrag()
          },
          onOpenDirectory: (directory) => {
            const sources = latest.current.dragging?.sources ?? []
            if (!sources.some((source) => holds(source, directory)))
              onOpenDirectory?.(directory)
          },
        },
  )

  function dragSources(next: Entry): Entry[] {
    const { entries, selected } = latest.current
    if (!selected.has(entryKey(next))) return [next]
    return entries.filter((entry) => selected.has(entryKey(entry)))
  }

  function getRowDrag(entry: Entry): RowDragHandlers | undefined {
    if (isCompact) return undefined
    return {
      draggable: true,
      onDragStart: (event) => {
        const sources = dragSources(entry)
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData(DRAG_MIME, sources.map(entryKey).join(','))
        event.target.addEventListener('dragend', endDrag, { once: true })
        setDragging({ sources, listing: latest.current.listing })
      },
      onDragEnd: endDrag,
    }
  }

  return {
    draggingKeys: dragging ? new Set(dragging.sources.map(entryKey)) : NO_KEYS,
    getRowDrag,
    target,
  }
}
