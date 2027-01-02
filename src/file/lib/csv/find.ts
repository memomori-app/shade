import type { CellPlace } from '@memomori-app/shade/file/lib/csv/selection'
import { sourceRow } from '@memomori-app/shade/file/lib/csv/sort'

export function findCells(
  rows: readonly (readonly string[])[],
  order: readonly number[] | undefined,
  query: string,
): CellPlace[] {
  const found: CellPlace[] = []
  const wanted = query.toLowerCase()
  if (!wanted) return found
  for (let row = 0; row < rows.length; row++) {
    const cells = rows[sourceRow(order, row)]!
    for (let column = 0; column < cells.length; column++)
      if (cells[column]!.toLowerCase().includes(wanted))
        found.push({ row, column })
  }
  return found
}

const compare = (a: CellPlace, b: CellPlace) =>
  a.row - b.row || a.column - b.column

export function matchIndex(
  matches: readonly CellPlace[],
  from: CellPlace,
  step: -1 | 0 | 1,
): number {
  const index =
    step < 0
      ? matches.findLastIndex((match) => compare(match, from) < 0)
      : matches.findIndex((match) => compare(match, from) >= step)
  if (index >= 0) return index
  return step < 0 ? matches.length - 1 : Math.min(0, matches.length - 1)
}
