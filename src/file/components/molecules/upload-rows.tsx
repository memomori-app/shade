import { Fragment, useCallback, type ReactNode } from 'react'
import { useVirtualRows } from '@memomori-app/shade/core/hooks/use-virtual-rows'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

const ESTIMATED_ROW_HEIGHT = 52

export function UploadRows({
  entries,
  children,
}: {
  entries: readonly UploadEntry[]
  children: (entry: UploadEntry) => ReactNode
}) {
  const {
    containerRef,
    items,
    totalSize,
    scrollMargin,
    measureElement,
    prefixCount,
  } = useVirtualRows({
    count: entries.length,
    estimateSize: ESTIMATED_ROW_HEIGHT,
    getItemKey: useCallback((index: number) => entries[index].id, [entries]),
  })

  if (items === null) {
    const rows = prefixCount === null ? entries : entries.slice(0, prefixCount)
    return (
      <div ref={containerRef} className="relative divide-y divide-line">
        {rows.map((entry) => (
          <Fragment key={entry.id}>{children(entry)}</Fragment>
        ))}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative" style={{ height: totalSize }}>
      {items.map((item) => (
        <div
          key={item.key}
          data-index={item.index}
          ref={measureElement}
          className="absolute top-0 left-0 w-full border-b border-line last:border-b-0"
          style={{ transform: `translateY(${item.start - scrollMargin}px)` }}
        >
          {children(entries[item.index])}
        </div>
      ))}
    </div>
  )
}
