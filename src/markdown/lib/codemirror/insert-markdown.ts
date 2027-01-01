import { EditorView } from '@codemirror/view'
import { startBelowTable } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  cellBlock,
  cellSpans,
  readRow,
  rowOf,
  tableAt,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export function insertInline(view: EditorView, before: string, after: string) {
  const { from, to } = view.state.selection.main
  if (cellBlock(view.state)) {
    const changes = view.state.changes(
      cellSpans(view.state, { from, to })!.flatMap((cell) => [
        { from: cell.from, insert: before },
        { from: cell.to, insert: after },
      ]),
    )
    view.dispatch({
      changes,
      selection: {
        anchor: changes.mapPos(from, -1),
        head: changes.mapPos(to, 1),
      },
    })
    view.focus()
    return
  }
  const selected = view.state.sliceDoc(from, to)
  if (selected) {
    view.dispatch({
      changes: { from, to, insert: `${before}${selected}${after}` },
      selection: { anchor: from + before.length, head: to + before.length },
    })
  } else {
    view.dispatch({
      changes: { from, insert: `${before}${after}` },
      selection: { anchor: from + before.length },
    })
  }
  view.focus()
}

export function insertBlock(
  view: EditorView,
  prefix: string,
  suffix?: string,
  endsAtBlankLine = false,
) {
  startBelowTable(view)
  const { from } = view.state.selection.main
  const { doc } = view.state
  const line = doc.lineAt(from)
  const runsOn =
    endsAtBlankLine &&
    line.number < doc.lines &&
    doc.line(line.number + 1).text.trim() !== ''
  const atLineStart = from === line.from && line.text === ''
  const insertAt = atLineStart ? line.from : line.to
  const newline = atLineStart ? '' : '\n'
  const text = suffix ? `${newline}${prefix}\n${suffix}` : `${newline}${prefix}`
  const cursorOffset = suffix
    ? insertAt + newline.length + prefix.length + 1
    : insertAt + newline.length + prefix.length
  view.dispatch({
    changes: { from: insertAt, insert: runsOn ? `${text}\n` : text },
    selection: { anchor: cursorOffset },
  })
  view.focus()
}

export function insertTable(view: EditorView, rows: number, columns: number) {
  const cells = (text: (index: number) => string) =>
    rowOf(Array.from({ length: columns }, (_, index) => text(index)))
  const text = [
    cells((index) => `Column ${index + 1}`),
    cells(() => '--------'),
    ...Array.from({ length: rows - 1 }, () => cells(() => 'Cell    ')),
  ].join('\n')
  insertBlock(view, text, undefined, true)
  const from = view.state.selection.main.head - text.length
  const first = readRow(view.state.doc.lineAt(from).text, from)[0]!
  view.dispatch({
    selection: { anchor: first.textFrom, head: first.textTo },
    scrollIntoView: true,
  })
}

export function insertEmbed(view: EditorView) {
  const { state } = view
  const { head, empty } = state.selection.main
  if (empty && !tableAt(state, head)) {
    const line = state.doc.lineAt(head)
    if (line.text) {
      view.dispatch({
        changes: { from: line.to, insert: '\n' },
        selection: { anchor: line.to + 1 },
      })
    }
  }
  insertInline(view, '![[', ']]')
}
