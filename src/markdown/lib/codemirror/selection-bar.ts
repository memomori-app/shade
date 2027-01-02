import { syntaxTree } from '@codemirror/language'
import { Prec, StateField, type EditorState } from '@codemirror/state'
import { isTouchDevice } from '@memomori-app/shade/core/hooks/use-is-compact'
import {
  boxAt,
  editorBar,
} from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { layoutEdit } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { cellBlock } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import type { Tool } from '@memomori-app/shade/markdown/lib/editor-tools'

const selectedByLayout = StateField.define<boolean>({
  create: () => false,
  update: (was, tr) =>
    tr.docChanged || tr.selection
      ? tr.annotation(layoutEdit) === true && tr.selection !== undefined
      : was,
})

function selectedText(state: EditorState) {
  const { main, ranges } = state.selection
  if (main.empty || ranges.length > 1 || cellBlock(state)) return null
  if (state.field(selectedByLayout)) return null
  if (isTouchDevice() || isOpaque(syntaxTree(state), main.from)) return null
  for (const text of state.doc.iterRange(main.from, main.to))
    if (/\S/.test(text)) return main
  return null
}

export const selectionBar = (tools: readonly Tool[]) =>
  Prec.high([
    selectedByLayout,
    editorBar({
      label: 'Selection',
      waitsForPointer: true,
      find: selectedText,
      groups: [{ items: tools }],
      place(view, { from, to, head }) {
        const box = boxAt(view, from, to)
        const line = view.coordsAtPos(head, head === to ? -1 : 1)
        return box && { box, line: line ?? box }
      },
    }),
  ])
