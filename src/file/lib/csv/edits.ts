import type { Delimiter } from '@memomori-app/charon/delimited'
import {
  nextLine,
  readRows,
  textStart,
  type RowSource,
  type Span,
} from '@memomori-app/shade/file/lib/csv/rows'

export type TextChange = { from: number; to: number; insert: string }

type CellEdit = { row: number; column: number; value: string }

export type TableEdit = (text: string, delimiter: Delimiter) => TextChange[]

const EMPTY_ROW = '""'

export function writeCell(value: string, delimiter: Delimiter): string {
  return value.includes(delimiter) || /["\r\n]/.test(value)
    ? `"${value.replaceAll('"', '""')}"`
    : value
}

const writeRow = (cells: readonly string[], delimiter: Delimiter) =>
  cells.join(delimiter) || EMPTY_ROW

function sourceCells(text: string, { cells, open }: RowSource): string[] {
  const written = cells.map(({ from, to }) => text.slice(from, to))
  if (open) written.push(`${written.pop()}"`)
  return written
}

function pad(cells: string[], length: number) {
  while (cells.length < length) cells.push('')
}

const widest = (rows: readonly RowSource[]) =>
  rows.reduce((width, { cells }) => Math.max(width, cells.length), 0)

function replaceRow(
  text: string,
  { from, to }: RowSource,
  written: string,
): TextChange[] {
  const before = text.slice(from, to)
  if (before === written) return []
  const shorter = Math.min(before.length, written.length)
  let start = 0
  while (start < shorter && before[start] === written[start]) start++
  let end = 0
  while (end < shorter - start && before.at(-1 - end) === written.at(-1 - end))
    end++
  return [
    {
      from: from + start,
      to: to - end,
      insert: written.slice(start, written.length - end),
    },
  ]
}

function appendRows(
  text: string,
  rows: readonly RowSource[],
  written: readonly string[],
): TextChange[] {
  if (written.length === 0) return []
  const last = rows.at(-1)
  const at = last?.to ?? text.length
  const insert = `${last?.open ? '"' : ''}${last ? '\n' : ''}${written.join('\n')}`
  return [{ from: at, to: at, insert }]
}

function editRows(
  text: string,
  delimiter: Delimiter,
  rows: readonly RowSource[],
  edit: (cells: string[]) => void,
) {
  return rows.flatMap((row) => {
    const cells = sourceCells(text, row)
    edit(cells)
    return replaceRow(text, row, writeRow(cells, delimiter))
  })
}

export const setCells =
  (edits: readonly CellEdit[]): TableEdit =>
  (text, delimiter) => {
    const rows = readRows(text, delimiter)
    const width = widest(rows)
    const byRow = new Map<number, CellEdit[]>()
    let needed = width
    let last = rows.length - 1
    for (const edit of edits) {
      const inRow = byRow.get(edit.row)
      if (inRow) inRow.push(edit)
      else byRow.set(edit.row, [edit])
      needed = Math.max(needed, edit.column + 1)
      last = Math.max(last, edit.row)
    }
    const widens = (row: number) => needed > width && (row === 0 || width <= 1)
    const write = (cells: string[], row: number) => {
      if (widens(row) || row >= rows.length) pad(cells, needed)
      for (const { column, value } of byRow.get(row) ?? []) {
        if (column >= cells.length && value === '') continue
        pad(cells, column + 1)
        const quoted =
          cells[column]!.startsWith('"') &&
          (cells.length > 1 || cells[column] !== EMPTY_ROW)
        const written = writeCell(value, delimiter)
        cells[column] =
          quoted && !written.startsWith('"') ? `"${written}"` : written
      }
      return writeRow(cells, delimiter)
    }
    const grows = last >= rows.length
    const changes = rows.flatMap((row, index) =>
      byRow.has(index) || widens(index) || (grows && row.open)
        ? replaceRow(text, row, write(sourceCells(text, row), index))
        : [],
    )
    const added = Array.from({ length: last + 1 - rows.length }, (_, index) =>
      write([], rows.length + index),
    )
    const closed = rows.map((row) => ({ ...row, open: false }))
    return [...changes, ...appendRows(text, closed, added)]
  }

export function rowSpan(text: string, delimiter: Delimiter, row: number): Span {
  const { from, to } = readRows(text, delimiter)[row]!
  return { from, to }
}

export function setCellIn(
  text: string,
  delimiter: Delimiter,
  { from, to }: Span,
  column: number,
  value: string,
): TextChange[] {
  const edit = setCells([{ row: 0, column, value }])
  return edit(text.slice(from, to), delimiter).map((change) => ({
    from: from + change.from,
    to: from + change.to,
    insert: change.insert,
  }))
}

export const insertRow =
  (at: number): TableEdit =>
  (text, delimiter) => {
    const rows = readRows(text, delimiter)
    const cells = Array.from({ length: Math.max(1, widest(rows)) }, () => '')
    const written = writeRow(cells, delimiter)
    const next = rows[at]
    return next
      ? [{ from: next.from, to: next.from, insert: `${written}\n` }]
      : appendRows(text, rows, [written])
  }

export const deleteRows =
  (indexes: readonly number[]): TableEdit =>
  (text, delimiter) => {
    const rows = readRows(text, delimiter)
    const gone = new Set(indexes)
    const changes: TextChange[] = []
    for (let first = 0; first < rows.length; first++) {
      if (!gone.has(first)) continue
      let last = first
      while (gone.has(last + 1)) last++
      const next = rows[last + 1]
      changes.push({
        from: next || first === 0 ? rows[first]!.from : rows[first - 1]!.to,
        to: next?.from ?? rows[Math.min(last, rows.length - 1)]!.to,
        insert: '',
      })
      first = last
    }
    return changes
  }

export function moveSlice<T>(items: T[], from: number, to: number, by: number) {
  items.splice(from + by, 0, ...items.splice(from, to - from + 1))
}

export const moveRows =
  (top: number, bottom: number, by: number): TableEdit =>
  (text, delimiter) => {
    const rows = readRows(text, delimiter)
    const written = rows.map((row) => sourceCells(text, row).join(delimiter))
    moveSlice(written, top, bottom, by)
    return rows.flatMap((row, index) => replaceRow(text, row, written[index]!))
  }

export const insertColumn =
  (at: number): TableEdit =>
  (text, delimiter) => {
    const rows = readRows(text, delimiter)
    const width = widest(rows)
    return editRows(text, delimiter, rows, (cells) => {
      if (at < cells.length || cells.length === width) cells.splice(at, 0, '')
    })
  }

function dropBlankLines(
  text: string,
  previous: RowSource | undefined,
  { from: to }: RowSource,
): TextChange[] {
  const from = previous ? nextLine(text, previous.to) : textStart(text)
  return from < to ? [{ from, to, insert: '' }] : []
}

export const deleteColumns =
  (left: number, right: number): TableEdit =>
  (text, delimiter) => {
    const rows = readRows(text, delimiter)
    if (left === 0 && right >= widest(rows) - 1)
      return deleteRows(rows.map((_, index) => index))(text, delimiter)
    const kept = rows.map((row) => {
      const cells = sourceCells(text, row)
      cells.splice(left, right - left + 1)
      return cells
    })
    const isOneColumn = kept.every((cells) => cells.length <= 1)
    return rows.flatMap((row, index) => [
      ...(isOneColumn ? dropBlankLines(text, rows[index - 1], row) : []),
      ...replaceRow(text, row, writeRow(kept[index]!, delimiter)),
    ])
  }

export const moveColumns =
  (left: number, right: number, by: number): TableEdit =>
  (text, delimiter) =>
    editRows(text, delimiter, readRows(text, delimiter), (cells) => {
      if (cells.length <= Math.min(left, left + by)) return
      pad(cells, Math.max(right, right + by) + 1)
      moveSlice(cells, left, right, by)
    })

export function changeText(text: string, changes: readonly TextChange[]) {
  let at = 0
  let result = ''
  for (const { from, to, insert } of changes) {
    result += text.slice(at, from) + insert
    at = to
  }
  return result + text.slice(at)
}
