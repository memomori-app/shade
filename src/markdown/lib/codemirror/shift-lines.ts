import {
  countColumn,
  type ChangeSpec,
  type EditorState,
  type Line,
} from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { leadingSpace } from '@memomori-app/shade/markdown/lib/codemirror/leading-space'

export const BLOCK_RE =
  /^((?:\s*>)*\s*)(#{1,6}\s+|(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?)?/
const QUOTES_RE = /^(?:[ \t]*>[ \t]?)*/
const MARKER_RE = /^(?:[-*+]|(\d+)[.)])[ \t]+/
const TAB_WIDTH = 4

const widthOf = (text: string) => countColumn(text, TAB_WIDTH)

export function selectedLines(state: EditorState): Line[] {
  const { from, to } = state.selection.main
  const first = state.doc.lineAt(from).number
  const end = state.doc.lineAt(to)
  const last = to > from && to === end.from ? end.number - 1 : end.number
  return Array.from({ length: last - first + 1 }, (_, index) =>
    state.doc.line(first + index),
  )
}

type Row = {
  line: Line
  quotes: number
  space: string
  indent: number
  content: number
  isBlank: boolean
  depth: number
  isItem: boolean
  number: number | null
  digits: number
}

function rowOf(line: Line): Row {
  const quotes = QUOTES_RE.exec(line.text)![0]
  const rest = line.text.slice(quotes.length)
  const space = leadingSpace(rest)
  const marker = MARKER_RE.exec(rest.slice(space.length))
  return {
    line,
    quotes: quotes.length,
    depth: quotes.split('>').length - 1,
    space,
    indent: widthOf(space),
    content: widthOf(space + (marker?.[0] ?? '')),
    isBlank: !rest.trim(),
    isItem: marker !== null,
    number: marker?.[1] ? Number(marker[1]) : null,
    digits: marker?.[1]?.length ?? 0,
  }
}

function itemAbove({ doc }: EditorState, below: Row, indent: number) {
  for (let n = below.line.number - 1; n > 0; n--) {
    const row = rowOf(doc.line(n))
    if (row.depth !== below.depth) return null
    if (row.isBlank || row.indent > indent) continue
    if (row.isItem) return row
    if (row.indent === 0) return null
  }
  return null
}

function childrenEnd({ doc }: EditorState, last: Row) {
  let end = last.line.number
  for (let n = end + 1; n <= doc.lines; n++) {
    const row = rowOf(doc.line(n))
    if (row.depth !== last.depth) break
    if (row.isBlank) continue
    if (row.indent <= last.indent) break
    end = n
  }
  return end
}

function newSpace(state: EditorState, item: Row, deeper: boolean) {
  if (!deeper && item.indent === 0) return ''
  const above = itemAbove(state, item, deeper ? item.indent : item.indent - 1)
  if (!deeper) return above ? above.space : ''
  return above && above.indent === item.indent
    ? item.space + ' '.repeat(above.content - above.indent)
    : item.space
}

export function shiftLines(view: EditorView, deeper: boolean): boolean {
  const { state } = view
  const { doc, selection } = state
  const lines = selectedLines(state)
  const first = rowOf(lines[0]!)
  const changes: ChangeSpec[] = []
  const insert = (at: number, text: string) =>
    changes.push({ from: at, insert: text })

  if (!first.isItem) {
    if (!first.depth) return false
    for (const { line, quotes, space, isBlank } of lines.map(rowOf)) {
      const at = line.from + quotes
      if (isBlank) continue
      if (deeper) insert(at, '  ')
      else
        changes.push({
          from: at,
          to: at + /^(?:\t| {0,2})/.exec(space)![0].length,
        })
    }
  } else {
    const space = newSpace(state, first, deeper)
    const indent = widthOf(space)
    const moved = indent - first.indent
    if (moved === 0) return true
    const before = itemAbove(state, first, indent)
    let number =
      before?.indent === indent && before.number !== null ? before.number : 0
    const until = childrenEnd(state, rowOf(lines.at(-1)!))
    for (let n = first.line.number; n <= until; n++) {
      const row = rowOf(doc.line(n))
      if (row.isBlank) continue
      const at = row.line.from + row.quotes
      const isMovedItem = row.indent === first.indent && row.number !== null
      const end = at + row.space.length
      changes.push({
        from: at,
        to: end,
        insert: row.space.startsWith(first.space)
          ? space + row.space.slice(first.space.length)
          : ' '.repeat(Math.max(0, row.indent + moved)),
      })
      if (isMovedItem)
        changes.push({
          from: end,
          to: end + row.digits,
          insert: String(++number),
        })
    }
  }
  const set = state.changes(changes)
  view.dispatch({
    changes: set,
    selection: {
      anchor: set.mapPos(selection.main.anchor, 1),
      head: set.mapPos(selection.main.head, 1),
    },
    scrollIntoView: true,
    userEvent: deeper ? 'input.indent' : 'delete.dedent',
  })
  return true
}
