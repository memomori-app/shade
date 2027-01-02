import { useMemo, useState } from 'react'
import { findCells, matchFrom } from '@memomori-app/shade/file/lib/csv/find'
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
  const { match, current } = useMemo(() => {
    const match = matchFrom(matches, { row, column }, 0)
    return { match, current: match ? matches.indexOf(match) : -1 }
  }, [matches, row, column])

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
      setOrigin(matchFrom(matches, match ?? start, by) ?? null),
    reset: () => setOrigin(null),
  }
}
