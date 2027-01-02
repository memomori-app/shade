import { useMemo, useState } from 'react'
import { findCells, matchIndex } from '@memomori-app/shade/file/lib/csv/find'
import type { CellPlace } from '@memomori-app/shade/file/lib/csv/selection'

export function useCellFind({
  open,
  rows,
  order,
  from,
}: {
  open: boolean
  rows: readonly (readonly string[])[]
  order: readonly number[] | undefined
  from: CellPlace | undefined
}) {
  const [typed, setTyped] = useState('')
  const [origin, setOrigin] = useState<CellPlace | null>(null)
  const query = open ? typed.trim() : ''
  const matches = useMemo(
    () => findCells(rows, order, query),
    [rows, order, query],
  )
  const start = origin ?? from ?? { row: 0, column: 0 }
  const { row, column } = start
  const current = useMemo(
    () => matchIndex(matches, { row, column }, 0),
    [matches, row, column],
  )
  const match = matches[current]

  return {
    typed,
    query,
    match,
    place: `${query}:${row}:${column}`,
    progress: query
      ? { total: matches.length, current, searching: false }
      : null,
    search: setTyped,
    step: (by: -1 | 1) =>
      setOrigin(matches[matchIndex(matches, match ?? start, by)] ?? null),
    reset: () => setOrigin(null),
  }
}
