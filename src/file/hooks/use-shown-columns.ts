import { useLayoutEffect, useMemo, useState, type RefObject } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

const MARGIN = 3
const BLOCK = 8

export type ColumnSize = { ch: number } | { px: number }

export type ShownColumns = {
  columns: { index: number; skipped: number }[]
  after: number
}

export function useShownColumns({
  sizes,
  rowNumberCh,
  scrollRef,
  rowNumberRef,
  kept,
}: {
  sizes: readonly ColumnSize[]
  rowNumberCh: number
  scrollRef: RefObject<HTMLElement | null>
  rowNumberRef: RefObject<HTMLElement | null>
  kept: readonly number[]
}): ShownColumns {
  const count = sizes.length
  const [{ ch, rem }, setUnit] = useState({ ch: 8, rem: 16 })
  const pixels = (size: ColumnSize) =>
    'px' in size ? size.px : size.ch * ch + rem

  const virtualizer = useVirtualizer({
    horizontal: true,
    count,
    getScrollElement: () => scrollRef.current,
    estimateSize: (index) => pixels(sizes[index]!),
    paddingStart: pixels({ ch: rowNumberCh }),
    rangeExtractor: (range) => {
      const blockOf = (index: number) => Math.floor(index / BLOCK)
      const first = blockOf(Math.max(0, range.startIndex - MARGIN)) * BLOCK
      const end = (blockOf(range.endIndex + MARGIN) + 1) * BLOCK
      const near = Array.from({ length: end - first }, (_, at) => first + at)
      return [...new Set([...near, ...kept])]
        .filter((index) => index < count)
        .sort((a, b) => a - b)
    },
  })

  useLayoutEffect(() => {
    const width = rowNumberRef.current?.offsetWidth
    if (!width) return
    const rem = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    )
    setUnit({ ch: (width - rem) / rowNumberCh, rem })
  }, [rowNumberRef, rowNumberCh])

  const widths = sizes.map(pixels).join()
  useLayoutEffect(() => virtualizer.measure(), [virtualizer, widths])

  const shown = virtualizer.getVirtualIndexes().join()
  return useMemo(() => {
    const indexes = shown ? shown.split(',').map(Number) : []
    return {
      columns: indexes.map((index, at) => ({
        index,
        skipped: index - (indexes[at - 1] ?? -1) - 1,
      })),
      after: count - 1 - (indexes.at(-1) ?? -1),
    }
  }, [shown, count])
}
