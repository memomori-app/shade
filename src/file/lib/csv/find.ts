import type { CellPlace } from '@memomori-app/shade/file/lib/csv/selection'

export function findCells(
  rows: readonly (readonly string[])[],
  order: readonly number[] | undefined,
  query: string,
): CellPlace[] {
  const wanted = query.toLowerCase()
  if (!wanted) return []
  return rows.flatMap((_, row) =>
    rows[(row > 0 && order?.[row - 1]) || row]!.flatMap((cell, column) =>
      cell.toLowerCase().includes(wanted) ? [{ row, column }] : [],
    ),
  )
}

const compare = (a: CellPlace, b: CellPlace) =>
  a.row - b.row || a.column - b.column

export function matchFrom(
  matches: readonly CellPlace[],
  from: CellPlace,
  step: -1 | 0 | 1,
): CellPlace | undefined {
  if (step < 0)
    return (
      matches.findLast((match) => compare(match, from) < 0) ?? matches.at(-1)
    )
  return matches.find((match) => compare(match, from) >= step) ?? matches.at(0)
}
