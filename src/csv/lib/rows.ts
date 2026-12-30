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

export function readRows(text: string, delimiter: Delimiter): RowSource[] {
  const rows: RowSource[] = []
  const code = delimiter.charCodeAt(0)
  let at = text.charCodeAt(0) === BOM ? 1 : 0
  while (at < text.length) {
    const row = readRow(text, at, code)
    rows.push(row)
    at = row.to + (text.startsWith('\r\n', row.to) ? 2 : 1)
  }
  while (rows.length > 0 && isBlank(rows.at(-1)!)) rows.pop()
  return rows.some(({ cells }) => cells.length > 1)
    ? rows.filter((row) => !isBlank(row))
    : rows
}
