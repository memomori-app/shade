import type { EditorView } from '@codemirror/view'
import { Minus, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'
import { editorBar } from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import {
  addPart,
  deleteBlock,
  deletePart,
  layoutPlace,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-edits'
import {
  liveLayouts,
  partsOf,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { layoutHost } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-view'

export type LayoutMenuRequest = { anchor: DOMRect }
export type OpenLayoutMenu = (request: LayoutMenuRequest) => void

const thenFocus = (edit: (view: EditorView) => void) => (view: EditorView) => {
  edit(view)
  view.focus()
}

export const layoutBar = (openMenu?: OpenLayoutMenu) =>
  editorBar({
    label: 'Container',
    find: layoutPlace,
    groups: [
      {
        isHidden: ({ block }) => block.part === undefined,
        items: [
          {
            label: 'Delete',
            Icon: Minus,
            run: thenFocus(deletePart),
            isDisabled: ({ block }) => partsOf(block).length < 2,
          },
          ({ block }) => `${block.part}s`,
          {
            label: 'Add',
            Icon: Plus,
            run: thenFocus((view) => addPart(view)),
          },
        ],
      },
      {
        isHidden: () => !openMenu,
        items: [
          {
            label: 'Layout options',
            Icon: SlidersHorizontal,
            run: (_view, { currentTarget }) =>
              openMenu?.({
                anchor: (currentTarget as Element).getBoundingClientRect(),
              }),
          },
        ],
      },
      {
        items: [
          {
            label: 'Delete container',
            Icon: Trash2,
            run: thenFocus(deleteBlock),
          },
        ],
      },
    ],
    place(view) {
      const { active } = view.state.facet(liveLayouts)
      const box = active && layoutHost(view, active.layout)?.blockBox()
      return box ? { box } : null
    },
  })
