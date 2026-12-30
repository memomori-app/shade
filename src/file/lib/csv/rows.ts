import type { Delimiter } from '@memomori-app/charon/delimited'

export type Span = { from: number; to: number }

export type RowSource = Span & { cells: Span[]; open: boolean }

const LF = 10
const CR = 13
const QUOTE = 34
const BOM = 0xfeff

function readRow(text: string, from: number, delimiter: number): RowSource {
  const cells: Span[] = []
  let at = from
  for (;;) {
    const start = at
    let open = false
    if (text.charCodeAt(at) === QUOTE) {
      open = true
      at++
      while (open && at < text.length) {
        if (text.charCodeAt(at) !== QUOTE) at++
        else if (text.charCodeAt(at + 1) === QUOTE) at += 2
        else {
          at++
          open = false
        }
      }
    }
    let code = text.charCodeAt(at)
    while (
      at < text.length &&
      code !== delimiter &&
      code !== LF &&
      code !== CR
    ) {
      at++
      code = text.charCodeAt(at)
    }
    cells.push({ from: start, to: at })
    if (at >= text.length || code !== delimiter)
      return { from, to: at, cells, open }
    at++
  }
}

const isBlank = ({ from, to }: RowSource) => from === to

export const textStart = (text: string) => (text.charCodeAt(0) === BOM ? 1 : 0)

export const nextLine = (text: string, lineEnd: number) =>
  lineEnd + (text.startsWith('\r\n', lineEnd) ? 2 : 1)

export function followRow(
  before: string,
  after: string,
  delimiter: Delimiter,
  row: number,
): number {
  const read = (text: string) =>
    readRows(text, delimiter).map(({ from, to }) => text.slice(from, to))
  const old = read(before)
  const now = read(after)
  let same = 0
  while (same <= row && same < now.length && old[same] === now[same]) same++
  if (same > row) return row
  let last = old.length - 1
  const shift = now.length - old.length
  while (last >= row && last + shift >= 0 && old[last] === now[last + shift])
    last--
  return last < row ? row + shift : row
}

export function readRows(text: string, delimiter: Delimiter): RowSource[] {
  const rows: RowSource[] = []
  const code = delimiter.charCodeAt(0)
  let at = textStart(text)
  while (at < text.length) {
    const row = readRow(text, at, code)
    rows.push(row)
    at = nextLine(text, row.to)
  }
  while (rows.length > 0 && isBlank(rows.at(-1)!)) rows.pop()
  return rows.some(({ cells }) => cells.length > 1)
    ? rows.filter((row) => !isBlank(row))
    : rows
}
