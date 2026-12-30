import { useCallback, useEffect, useMemo, useState } from 'react'
import { clsx } from 'clsx'
import { SLIDE_CLASS } from '@memomori-app/shade/core/components/atoms/slide'
import { FileRow } from '@memomori-app/shade/file/components/molecules/file-row'
import { useVirtualRows } from '@memomori-app/shade/core/hooks/use-virtual-rows'
import {
  ROW_HEIGHT,
  useRowLayout,
} from '@memomori-app/shade/file/hooks/use-row-layout'
import { useRevealPreview } from '@memomori-app/shade/file/hooks/use-reveal-preview'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { matchesShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import {
  useFileList,
  usePreviewOpen,
} from '@memomori-app/shade/file/state/contexts/file-list-context'

type ActiveRow = { key: string | null; index: number }

export function FileList({ entries }: { entries: ListEntry[] }) {
  const { onOpen, narrow } = useFileList()
  const height = ROW_HEIGHT[useRowLayout(narrow)]
  const {
    containerRef,
    items,
    totalSize,
    scrollMargin,
    scrollToIndex,
    prefixCount,
  } = useVirtualRows({
    count: entries.length,
    estimateSize: height,
    getItemKey: useCallback(
      (index: number) => entryKey(entries[index]),
      [entries],
    ),
  })

  useRevealPreview(entries, scrollToIndex)

  const previewOpen = usePreviewOpen()
  const [activeRow, setActiveRow] = useState<ActiveRow>({ key: null, index: 0 })
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const [focusedRow, setFocusedRow] = useState<HTMLElement | null>(null)
  const active = useMemo(
    () => locateRow(entries, activeRow),
    [entries, activeRow],
  )

  function activate(index: number) {
    const entry = entries[index]
    setActiveRow({ key: entry ? entryKey(entry) : null, index })
  }

  function rowBodyAt(index: number) {
    return containerRef.current?.querySelector<HTMLElement>(
      `[data-row-index="${index}"] [data-row-body]`,
    )
  }

  useEffect(() => {
    if (focusIndex !== null) {
      const inRange = focusIndex < entries.length
      const row = inRange ? rowBodyAt(focusIndex) : null
      if (row) {
        row.focus()
        setFocusIndex(null)
        return
      }
      if (inRange) return
      setFocusIndex(null)
    }
    if (!focusedRow || focusedRow.isConnected) return
    setFocusedRow(null)
    if (document.activeElement !== document.body) return
    rowBodyAt(active)?.focus()
  })

  function moveActive(index: number) {
    const next = Math.max(0, Math.min(entries.length - 1, index))
    activate(next)
    scrollToIndex(next)
    setFocusIndex(next)
    const entry = entries[next]
    if (previewOpen && entry && entry.kind !== 'directory') onOpen(entry)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (entries.length === 0) return
    if (!(event.target instanceof HTMLElement)) return
    if (event.target.dataset.rowBody === undefined) return

    if (matchesShortcut(event, 'nextFile')) moveActive(active + 1)
    else if (matchesShortcut(event, 'previousFile')) moveActive(active - 1)
    else if (matchesShortcut(event, 'firstFile')) moveActive(0)
    else if (matchesShortcut(event, 'lastFile')) moveActive(entries.length - 1)
    else return
    event.preventDefault()
  }

  function handleFocus(event: React.FocusEvent) {
    if (!(event.target instanceof HTMLElement)) return
    const row = event.target.closest<HTMLElement>('[data-row-index]')
    const index = Number(row?.dataset.rowIndex)
    if (!Number.isInteger(index)) return
    activate(index)
    setFocusIndex((pending) => (pending === index ? pending : null))
    setFocusedRow(event.target)
  }

  function rowTabIndex(index: number) {
    return index === active ? 0 : -1
  }

  if (items === null) {
    const rows = prefixCount === null ? entries : entries.slice(0, prefixCount)
    return (
      <div
        ref={containerRef}
        className="flex flex-col relative"
        onKeyDown={handleKeyDown}
        onFocusCapture={handleFocus}
      >
        {rows.map((entry, index) => (
          <FileRow
            key={entryKey(entry)}
            entry={entry}
            index={index}
            tabIndex={rowTabIndex(index)}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: totalSize }}
      onKeyDown={handleKeyDown}
      onFocusCapture={handleFocus}
    >
      {items.map((item) => (
        <div
          key={item.key}
          data-index={item.index}
          className={clsx(
            'absolute top-0 left-0 w-full transition-transform',
            SLIDE_CLASS,
          )}
          style={{ transform: `translateY(${item.start - scrollMargin}px)` }}
        >
          <FileRow
            entry={entries[item.index]}
            index={item.index}
            tabIndex={rowTabIndex(item.index)}
          />
        </div>
      ))}
    </div>
  )
}

function locateRow(entries: ListEntry[], { key, index }: ActiveRow): number {
  const isActive = (entry: ListEntry) => entryKey(entry) === key
  if (key !== null) {
    if (index < entries.length && isActive(entries[index])) return index
    const moved = entries.findIndex(isActive)
    if (moved >= 0) return moved
  }
  return Math.min(index, Math.max(entries.length - 1, 0))
}
