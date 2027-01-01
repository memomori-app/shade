import { syntaxTree } from '@codemirror/language'
import { Prec, type EditorState } from '@codemirror/state'
import {
  boxAt,
  editorBar,
} from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { cellBlock } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import type { Tool } from '@memomori-app/shade/markdown/lib/editor-tools'

const TOUCH = '(pointer: coarse)'

function selectedText(state: EditorState) {
  const { main, ranges } = state.selection
  if (main.empty || ranges.length > 1 || cellBlock(state)) return null
  if (window.matchMedia(TOUCH).matches) return null
  if (!/\S/.test(state.sliceDoc(main.from, main.to))) return null
  return isOpaque(syntaxTree(state), main.from) ? null : main
}

export const selectionBar = (tools: readonly Tool[]) =>
  Prec.high(
    editorBar({
      label: 'Selection',
      waitsForPointer: true,
      find: selectedText,
      build(group) {
        group(tools)
      },
      place(view, { from, to, head }) {
        const box = boxAt(view, from, to)
        const line = view.coordsAtPos(head, head === to ? -1 : 1)
        return box && { box, line: line ?? box }
      },
    }),
  )
