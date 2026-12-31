import { useCallback, useEffect, useState } from 'react'
import { clsx } from 'clsx'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { FileCard } from '@memomori-app/shade/file/components/molecules/file-card'
import { useVirtualRows } from '@memomori-app/shade/core/hooks/use-virtual-rows'
import { useRevealPreview } from '@memomori-app/shade/file/hooks/use-reveal-preview'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

const gap = { base: 4, lg: 8 } as const
const layout = {
  'data-file-grid': '',
  columns: { base: 2, sm: { min: 48 } },
  gap,
  rowGap: { base: 6, lg: 8 },
} as const

const PREFIX_CARDS = 24

const CARD_LABEL_HEIGHT = 36
const ROW_GAP = 24

type Track = { columns: number; width: number }

export function FileGrid({
  entries,
  onColumnsChange,
}: {
  entries: ListEntry[]
  onColumnsChange?: (columns: number) => void
}) {
  const [track, setTrack] = useState<Track | null | undefined>(undefined)

  const columns = track ? track.columns : null
  const rowCount = columns ? Math.ceil(entries.length / columns) : 0

  const {
    containerRef,
    items,
    totalSize,
    scrollMargin,
    measureElement,
    scrollToIndex,
    prefixCount,
  } = useVirtualRows({
    count: rowCount,
    estimateSize: (track?.width ?? 0) + CARD_LABEL_HEIGHT + ROW_GAP,
    getItemKey: useCallback(
      (index: number) => entryKey(entries[index * (columns ?? 1)]),
      [entries, columns],
    ),
  })

  const virtual = items !== null && columns !== null
  useRevealPreview(
    entries,
    virtual ? (index) => scrollToIndex(Math.floor(index / columns)) : undefined,
  )

  useEffect(() => {
    if (columns !== null) onColumnsChange?.(columns)
  }, [columns, onColumnsChange])

  useEffect(() => {
    const node = containerRef.current
    if (!node) {
      setTrack(null)
      return
    }

    const measure = () => {
      const next = readTrack(node)
      setTrack((current) =>
        current &&
        next &&
        current.columns === next.columns &&
        current.width === next.width
          ? current
          : next,
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [containerRef])

  const limit = plainLimit(track, prefixCount, columns)

  return (
    <div className="px-2">
      <div
        className="relative"
        style={virtual ? { height: totalSize } : undefined}
      >
        <Grid ref={containerRef} {...layout}>
          {!virtual &&
            entries
              .slice(0, limit ?? undefined)
              .map((entry) => <FileCard key={entryKey(entry)} entry={entry} />)}
        </Grid>
        {virtual &&
          items.map((item) => {
            const start = item.index * columns
            return (
              <div
                key={item.key}
                data-index={item.index}
                ref={measureElement}
                className={clsx(
                  'absolute top-0 left-0 w-full',
                  item.index < rowCount - 1 && 'pb-6 lg:pb-8',
                )}
                style={{
                  transform: `translateY(${item.start - scrollMargin}px)`,
                }}
              >
                <Grid columns={columns} gap={gap}>
                  {entries.slice(start, start + columns).map((entry) => (
                    <FileCard key={entryKey(entry)} entry={entry} />
                  ))}
                </Grid>
              </div>
            )
          })}
      </div>
    </div>
  )
}

function readTrack(node: HTMLElement): Track | null {
  const tracks = getComputedStyle(node)
    .gridTemplateColumns.split(' ')
    .filter(Boolean)
  const width = Number.parseFloat(tracks[0] ?? '')
  if (tracks.length === 0 || !Number.isFinite(width)) return null
  return { columns: tracks.length, width }
}

function plainLimit(
  track: Track | null | undefined,
  prefixCount: number | null,
  columns: number | null,
): number | null {
  if (track === undefined) return PREFIX_CARDS
  if (columns === null || prefixCount === null) return null
  return prefixCount * columns
}
