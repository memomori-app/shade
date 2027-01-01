import { Facet, type EditorState, type Text } from '@codemirror/state'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

export type Align = 'left' | 'center' | 'right' | null

export type TableCell = Span & {
  innerFrom: number
  textFrom: number
  textTo: number
}

export type TableRow = Span & { cells: readonly TableCell[] }

export type Table = Span & {
  columns: number
  aligns: readonly Align[]
  delimiter: Span
  indent: number
  rows: readonly TableRow[]
}

export type CellPlace = { table: Table; row: number; column: number }

export type CellBlock = {
  table: Table
  top: number
  bottom: number
  left: number
  right: number
}

export const gridTables = Facet.define<readonly Table[], readonly Table[]>({
  combine: (values) => values.flat(),
})

const EDGE_RE = /\\.|!?\[\[[^[\]\n]+\]\]|\|/g

export function rowEdges(row: string): number[] {
  const edges = [...row.matchAll(EDGE_RE)].flatMap(({ 0: mark, index }) =>
    mark === '|' ? [index] : [],
  )
  if (!/^\s*\|/.test(row)) edges.unshift(-1)
  return edges
}

export function readRow(row: string, from = 0): TableCell[] {
  const edges = rowEdges(row)
  return edges.flatMap((edge, index) => {
    const last = index === edges.length - 1
    const start = edge + 1
    const end = last ? row.length : edges[index + 1]!
    const inner = row.slice(start, end)
    const text = inner.trim()
    if (last && !text && index > 0) return []
    const lead = inner.length - inner.trimStart().length
    const textStart = start + (text ? lead : inner.length > 1 ? 1 : 0)
    return [
      {
        from: from + (index === 0 ? 0 : edge),
        to: from + end,
        innerFrom: from + start,
        textFrom: from + textStart,
        textTo: from + textStart + text.length,
      },
    ]
  })
}

function alignOf(mark: string): Align {
  const left = mark.startsWith(':')
  if (mark.endsWith(':')) return left ? 'center' : 'right'
  return left ? 'left' : null
}

export function readTable(doc: Text, { from, to }: Span): Table {
  const header = doc.lineAt(from)
  const delimiter = doc.line(header.number + 1)
  const aligns = readRow(delimiter.text).map((cell) =>
    alignOf(delimiter.text.slice(cell.textFrom, cell.textTo)),
  )
  const rows: TableRow[] = []
  for (let line = header; ; line = doc.line(line.number + 1)) {
    if (line.number !== delimiter.number)
      rows.push({
        from: line.from,
        to: line.to,
        cells: readRow(line.text, line.from),
      })
    if (line.to >= to) break
  }
  return {
    from,
    to,
    columns: aligns.length,
    aligns,
    delimiter: { from: delimiter.from, to: delimiter.to },
    indent: /^\s*/.exec(header.text)![0].length,
    rows,
  }
}

export const shownCells = ({ columns }: Table, { cells }: TableRow) =>
  cells.slice(0, columns)

export function tableAt(state: EditorState, pos: number): Table | null {
  return (
    state
      .facet(gridTables)
      .find((table) => table.from <= pos && pos <= table.to) ?? null
  )
}

export function placeIn(table: Table, pos: number): CellPlace {
  const { rows, delimiter } = table
  const found = rows.findIndex((row) => pos <= row.to)
  const row =
    found < 0 ? rows.length - 1 : pos >= delimiter.from ? Math.max(found, 1) : 0
  const shown = shownCells(table, rows[row]!)
  const column = shown.findIndex((cell) => pos <= cell.to)
  return { table, row, column: column < 0 ? shown.length - 1 : column }
}

export const isEmptyRow = ({ cells }: TableRow) =>
  cells.every(({ textFrom, textTo }) => textFrom === textTo)

export const isUnpadded = ({ innerFrom, to }: TableCell) => innerFrom === to

export function cellAt({ table, row, column }: CellPlace): TableCell | null {
  return shownCells(table, table.rows[row]!)[column] ?? null
}

export function activeCell(state: EditorState): CellPlace | null {
  const { head } = state.selection.main
  const table = tableAt(state, head)
  return table && placeIn(table, head)
}

export function clampToCell(cell: TableCell, pos: number): number {
  return Math.max(cell.textFrom, Math.min(pos, cell.textTo))
}

export function cellEnd(row: string, column: number): number {
  return readRow(row)[column]?.textTo ?? row.length
}

export const sideOf = ({ textFrom }: TableCell, pos: number) =>
  pos > textFrom ? -1 : 1

export function touchesTable(state: EditorState, { from, to }: Span) {
  return state
    .facet(gridTables)
    .some((table) => table.from <= to && from <= table.to)
}

export function inOneTable(
  state: EditorState,
  { from, to }: Span = state.selection.main,
) {
  const table = tableAt(state, from)
  return table !== null && to <= table.to
}

export function cellBlock(
  state: EditorState,
  { from, to }: Span = state.selection.main,
): CellBlock | null {
  const table = tableAt(state, from)
  if (!table || to > table.to) return null
  const start = placeIn(table, from)
  const end = placeIn(table, to)
  const first = cellAt(start)
  const last = cellAt(end)
  if (first === last || first?.textFrom !== from || last?.textTo !== to)
    return null
  return {
    table,
    top: start.row,
    bottom: end.row,
    left: Math.min(start.column, end.column),
    right: Math.max(start.column, end.column),
  }
}

export const blockCells = ({ table, top, bottom, left, right }: CellBlock) =>
  table.rows
    .slice(top, bottom + 1)
    .flatMap((row) => shownCells(table, row).slice(left, right + 1))

export const inBlock = (
  { table, top, bottom, left, right }: CellBlock,
  place: CellPlace,
) =>
  place.table === table &&
  place.row >= top &&
  place.row <= bottom &&
  place.column >= left &&
  place.column <= right

export function tablePlace(state: EditorState): (CellPlace & CellBlock) | null {
  const place = activeCell(state)
  const block = selectedBlock(state)
  return place && block && { ...place, ...block }
}

export const rowOf = (cells: readonly string[]) => `| ${cells.join(' | ')} |`

export function selectedBlock(state: EditorState): CellBlock | null {
  const place = activeCell(state)
  if (!place) return null
  const { table, row, column } = place
  return (
    cellBlock(state) ?? {
      table,
      top: row,
      bottom: row,
      left: column,
      right: column,
    }
  )
}

export function cellSpans(state: EditorState, span: Span): Span[] | null {
  const block = cellBlock(state, span)
  if (block)
    return blockCells(block)
      .map(({ textFrom, textTo }) => ({ from: textFrom, to: textTo }))
      .filter(({ from, to }) => from < to)
  const { from, to } = span
  if (!tableAt(state, from) || !tableAt(state, to)) return null
  const overlaps = (part: Span) => part.from < to && part.to > from
  const cells = state
    .facet(gridTables)
    .filter(overlaps)
    .flatMap((table) =>
      table.rows.filter(overlaps).flatMap((row) => shownCells(table, row)),
    )
    .filter((cell) => cell.textFrom < to && cell.textTo > from)
  if (cells.length === 0) return null
  return cells
    .map((cell) => ({
      from: Math.max(from, cell.textFrom),
      to: Math.min(to, cell.textTo),
    }))
    .filter((cell) => cell.from < cell.to)
}

export const escapePipes = (text: string) =>
  text.replace(/\\[^]|\|/g, (mark) => (mark === '|' ? '\\|' : mark))

export const unescapePipes = (text: string) => text.replaceAll('\\|', '|')
