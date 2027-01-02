import { useCallback, useEffect, useState } from 'react'
import { clsx } from 'clsx'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { FileCard } from '@memomori-app/shade/file/components/molecules/file-card'
import { useVirtualRows } from '@memomori-app/shade/core/hooks/use-virtual-rows'
import {
  useRevealPreview,
  type Revealed,
} from '@memomori-app/shade/file/hooks/use-reveal-preview'
import {
  entryKey,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

const tracks = {
  columns: { base: 2, sm: { min: 48 } },
  gap: { base: 4, lg: 8 },
} as const
const fileRowGap = { base: 6, lg: 8 } as const

const PREFIX_CARDS = 24

const FOLDER_HEIGHT = 44
const FOLDERS_GAP = 20
const CARD_LABEL_HEIGHT = 36
const ROW_GAP = 24

type Track = { columns: number; width: number }

export function FileGrid({
  entries,
  onColumnsChange,
  revealed,
}: {
  entries: ListEntry[]
  revealed?: Revealed
  onColumnsChange?: (columns: number) => void
}) {
  const [track, setTrack] = useState<Track | null | undefined>(undefined)

  const columns = track ? track.columns : null
  const cardWidth = track?.width ?? 0
  const folderCount = leadingFolders(entries)
  const hasFiles = entries.length > folderCount
  const folderRows = Math.ceil(folderCount / (columns ?? 1))
  const rowCount = columns
    ? folderRows + Math.ceil((entries.length - folderCount) / columns)
    : 0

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
    estimateSize: useCallback(
      (index: number) => {
        if (index >= folderRows) return cardWidth + CARD_LABEL_HEIGHT + ROW_GAP
        const last = index === folderRows - 1 && hasFiles
        return FOLDER_HEIGHT + (last ? FOLDERS_GAP : 0)
      },
      [folderRows, hasFiles, cardWidth],
    ),
    getItemKey: useCallback(
      (index: number) =>
        entryKey(entries[rowStart(index, folderRows, folderCount, columns)]),
      [entries, folderRows, folderCount, columns],
    ),
  })

  const virtual = items !== null && columns !== null
  useRevealPreview(
    entries,
    virtual
      ? (index) =>
          scrollToIndex(
            index < folderCount
              ? Math.floor(index / columns)
              : folderRows + Math.floor((index - folderCount) / columns),
          )
      : undefined,
    revealed,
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

  const limit = plainLimit(track, prefixCount, columns) ?? entries.length

  return (
    <div className="px-2">
      <div
        className="relative"
        style={virtual ? { height: totalSize } : undefined}
      >
        <Grid ref={containerRef} data-file-grid="" {...tracks} />
        {!virtual && (
          <>
            {folderCount > 0 && (
              <div className={clsx(hasFiles && 'pb-5')}>
                <Grid {...tracks} rowGap={0}>
                  {entries.slice(0, Math.min(folderCount, limit)).map(card)}
                </Grid>
              </div>
            )}
            <Grid {...tracks} rowGap={fileRowGap}>
              {entries.slice(folderCount, limit).map(card)}
            </Grid>
          </>
        )}
        {virtual &&
          items.map((item) => {
            const folders = item.index < folderRows
            const start = rowStart(item.index, folderRows, folderCount, columns)
            const end = folders
              ? Math.min(start + columns, folderCount)
              : start + columns
            return (
              <div
                key={item.key}
                data-index={item.index}
                ref={measureElement}
                className={clsx(
                  'absolute top-0 left-0 w-full',
                  folders
                    ? hasFiles && item.index === folderRows - 1 && 'pb-5'
                    : item.index < rowCount - 1 && 'pb-6 lg:pb-8',
                )}
                style={{
                  transform: `translateY(${item.start - scrollMargin}px)`,
                }}
              >
                <Grid columns={columns} gap={tracks.gap}>
                  {entries.slice(start, end).map(card)}
                </Grid>
              </div>
            )
          })}
      </div>
    </div>
  )
}

function card(entry: ListEntry) {
  return <FileCard key={entryKey(entry)} entry={entry} />
}

function leadingFolders(entries: ListEntry[]): number {
  const first = entries.findIndex((entry) => !isDirectoryEntry(entry))
  return first === -1 ? entries.length : first
}

function rowStart(
  row: number,
  folderRows: number,
  folderCount: number,
  columns: number | null,
): number {
  const width = columns ?? 1
  return row < folderRows
    ? row * width
    : folderCount + (row - folderRows) * width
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
