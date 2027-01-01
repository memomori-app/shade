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

export const layoutBar = (openMenu?: OpenLayoutMenu) =>
  editorBar({
    label: 'Container',
    find: layoutPlace,
    build(group) {
      const parts = group([
        {
          label: 'Delete',
          Icon: Minus,
          run(view) {
            deletePart(view)
            view.focus()
          },
        },
        '',
        {
          label: 'Add',
          Icon: Plus,
          run(view) {
            addPart(view)
            view.focus()
          },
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
          run(view) {
            deleteBlock(view)
            view.focus()
          },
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
