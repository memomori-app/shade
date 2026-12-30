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
    .map((_, index) => index + 1)
    .sort((a, b) => {
      const left = rows[a]![column] ?? ''
      const right = rows[b]![column] ?? ''
      if (left === '' || right === '')
        return left === right ? 0 : left === '' ? 1 : -1
      return sign * collator.compare(left, right)
    })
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
