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
    build(group) {
      const parts = group([
        {
          label: 'Delete',
          Icon: Minus,
          run: thenFocus(deletePart),
        },
        '',
        {
          label: 'Add',
          Icon: Plus,
          run: thenFocus((view) => addPart(view)),
        },
      ])
      if (openMenu)
        group([
          {
            label: 'Layout options',
            Icon: SlidersHorizontal,
            run: (_view, { currentTarget }) =>
              openMenu({
                anchor: (currentTarget as Element).getBoundingClientRect(),
              }),
          },
        ])
      group([
        {
          label: 'Delete container',
          Icon: Trash2,
          run: thenFocus(deleteBlock),
        },
      ])
      const [minus] = parts.buttons
      const [name] = parts.texts
      return ({ block }) => {
        parts.el.style.display = block.part === undefined ? 'none' : ''
        name!.textContent = `${block.part}s`
        minus!.disabled = partsOf(block).length < 2
      }
    },
    place(view) {
      const { active } = view.state.facet(liveLayouts)
      const box = active && layoutHost(view, active.layout)?.blockBox()
      return box ? { box } : null
    },
  })
