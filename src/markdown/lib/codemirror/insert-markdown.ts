import { EditorView } from '@codemirror/view'

export function insertInline(view: EditorView, before: string, after: string) {
  const { from, to } = view.state.selection.main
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

export function insertBlock(view: EditorView, prefix: string, suffix?: string) {
  const { from } = view.state.selection.main
  const line = view.state.doc.lineAt(from)
  const atLineStart = from === line.from && line.text === ''
  const insertAt = atLineStart ? line.from : line.to
  const newline = atLineStart ? '' : '\n'
  const text = suffix ? `${newline}${prefix}\n${suffix}` : `${newline}${prefix}`
  const cursorOffset = suffix
    ? insertAt + newline.length + prefix.length + 1
    : insertAt + newline.length + prefix.length
  view.dispatch({
    changes: { from: insertAt, insert: text },
    selection: { anchor: cursorOffset },
  })
  view.focus()
}
