import { readNumber } from '@memomori-app/shade/file/lib/csv/number'

export type Sort = {
  column: number
  direction: 'asc' | 'desc'
  order: number[]
} | null

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
})

export function sortRows(
  rows: readonly string[][],
  column: number,
  direction: 'asc' | 'desc',
): number[] {
  const sign = direction === 'asc' ? 1 : -1
  return rows
    .slice(1)
    .map((cells, index) => {
      const text = cells[column] ?? ''
      return { row: index + 1, text, number: readNumber(text) }
    })
    .sort((a, b) => {
      if (a.text === '' || b.text === '')
        return Number(a.text === '') - Number(b.text === '')
      return sign * compareCells(a, b)
    })
    .map(({ row }) => row)
}

export const sourceRow = (
  order: readonly number[] | undefined,
  shown: number,
) => (shown > 0 ? (order?.[shown - 1] ?? shown) : shown)

export const shownRow = (
  order: readonly number[] | undefined,
  source: number,
) => (order && source > 0 ? order.indexOf(source) + 1 : source)

type SortCell = { text: string; number: number | null }

function compareCells(a: SortCell, b: SortCell): number {
  if (a.number === null && b.number !== null) return 1
  if (a.number !== null && b.number === null) return -1
  const difference = (a.number ?? 0) - (b.number ?? 0)
  return difference || collator.compare(a.text, b.text)
}

export function nextSort(
  rows: readonly string[][],
  current: Sort,
  column: number,
): Sort {
  if (current?.column === column && current.direction === 'desc') return null
  const direction = current?.column === column ? 'desc' : 'asc'
  return { column, direction, order: sortRows(rows, column, direction) }
}

export function orderAfterInsert(
  order: readonly number[],
  at: number,
  shownAt: number,
): number[] {
  const next = order.map((row) => (row >= at ? row + 1 : row))
  next.splice(shownAt, 0, at)
  return next
}

export function orderAfterDelete(
  order: readonly number[],
  gone: readonly number[],
): number[] {
  const removed = new Set(gone)
  let above = 0
  const shift = Array.from(
    { length: order.length + gone.length + 1 },
    (_, row) => (removed.has(row) ? above++ : above),
  )
  return order
    .filter((row) => !removed.has(row))
    .map((row) => row - shift[row]!)
}
