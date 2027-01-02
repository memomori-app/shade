import type { EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { Trash2 } from 'lucide-react'
import {
  boxAt,
  editorBar,
} from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import { codeBlockAt } from '@memomori-app/shade/markdown/lib/codemirror/inside-nodes'
import { CODE_CLASS } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { closestAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'

function selectedBlock(state: EditorState): Span | null {
  const { main, ranges } = state.selection
  if (ranges.length > 1) return null
  const block =
    codeBlockAt(state, main.from, 1) ?? codeBlockAt(state, main.from)
  return block && main.to <= block.to ? block : null
}

function deleteBlock(view: EditorView, _event: MouseEvent, { from, to }: Span) {
  view.dispatch({
    changes: { from, to },
    selection: { anchor: from },
    scrollIntoView: true,
    userEvent: 'delete',
  })
  view.focus()
}

export const codeBar = editorBar<Span>({
  label: 'Code block',
  find: selectedBlock,
  groups: [
    {
      items: [{ label: 'Delete code block', Icon: Trash2, run: deleteBlock }],
    },
  ],
  place(view, { from, to }) {
    const { head } = view.state.selection.main
    const line = closestAt(view, head, CODE_CLASS)?.getBoundingClientRect()
    const box = boxAt(view, from, to)
    if (!line || !box) return null
    const { left, right } = line
    return { box: { top: box.top, bottom: box.bottom, left, right }, line }
  },
})
