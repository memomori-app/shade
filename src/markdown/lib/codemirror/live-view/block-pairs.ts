import { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import { EditorView, keymap, type Command } from '@codemirror/view'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { continued } from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'
import type { BlockField } from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'

const MARKER_RE =
  /^((?:\s*>)*\s*(?:(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?)?)(`{3,}|~{3}|\$\$)$/

function closesOpenBlock(
  state: EditorState,
  field: BlockField,
  marker: string,
  pos: number,
): boolean {
  if (isOpaque(syntaxTree(state), pos)) return true
  if (marker !== '$$') return false
  const { blocks } = state.field(field)
  const inBlock = (at: number) =>
    blocks.some(({ from, to }) => from <= at && at <= to)
  if (inBlock(pos)) return true
  let open = false
  for (let n = 1; n < state.doc.lineAt(pos).number; n++) {
    const line = state.doc.line(n)
    if (line.text.trim() === marker && !inBlock(line.from)) open = !open
  }
  return open
}

function pairedLineEnd(state: EditorState, pos: number, marker: string) {
  const { doc } = state
  const line = doc.lineAt(pos)
  if (line.number === doc.lines) return null
  const next = doc.line(line.number + 1)
  return next.text.replace(/^[\s>]+/, '').trim() === marker ? next.to : null
}

function closeBlocks(field: BlockField) {
  return EditorView.inputHandler.of((view, from, to, text) => {
    const { state } = view
    if (state.readOnly || from !== to || state.selection.ranges.length > 1)
      return false
    const line = state.doc.lineAt(from)
    if (from !== line.to) return false
    const typed = MARKER_RE.exec(line.text + text)
    if (!typed || text !== typed[2]!.at(-1)) return false
    const [, indent, marker] = typed
    const shorter = marker!.slice(1)
    if (shorter.length > 2) {
      const end = pairedLineEnd(state, from, shorter)
      if (end === null) return false
      view.dispatch({
        changes: [
          { from, insert: text },
          { from: end, insert: text },
        ],
        selection: { anchor: from + 1 },
        userEvent: 'input.type',
      })
      return true
    }
    const closing = closesOpenBlock(state, field, marker!, from)
    const paired = closing ? pairedLineEnd(state, from, marker!) : null
    if (closing && paired === null) return false
    view.dispatch({
      changes: {
        from,
        to: paired ?? from,
        insert: closing ? text : `${text}\n${continued(indent!)}${marker}`,
      },
      selection: { anchor: from + text.length },
      scrollIntoView: true,
      userEvent: 'input.type',
    })
    return true
  })
}

const deleteEmptyPair: Command = ({ state, dispatch }) => {
  const { main, ranges } = state.selection
  if (state.readOnly || ranges.length > 1 || !main.empty) return false
  const line = state.doc.lineAt(main.head)
  const marker = MARKER_RE.exec(line.text)?.[2]
  if (!marker || main.head !== line.to) return false
  const paired = pairedLineEnd(state, main.head, marker)
  if (paired === null) return false
  dispatch(
    state.update({
      changes: { from: main.head - 1, to: paired },
      scrollIntoView: true,
      userEvent: 'delete.backward',
    }),
  )
  return true
}

export function blockPairs(field: BlockField) {
  return [
    closeBlocks(field),
    keymap.of([{ key: 'Backspace', run: deleteEmptyPair }]),
  ]
}
