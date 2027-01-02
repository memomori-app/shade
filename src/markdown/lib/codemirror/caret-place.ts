import type { EditorView } from '@codemirror/view'

const GAP = 4

export function belowCaret(view: EditorView) {
  const caret = view.coordsAtPos(view.state.selection.main.from)
  const { left, top } = caret ?? view.dom.getBoundingClientRect()
  return { x: left, y: (caret?.bottom ?? top) + GAP }
}
