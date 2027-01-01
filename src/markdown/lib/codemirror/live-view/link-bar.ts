import { completionStatus } from '@codemirror/autocomplete'
import { Prec } from '@codemirror/state'
import {
  boxAt,
  editorBar,
} from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import { askForLink } from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import {
  linkAt,
  removeLink,
} from '@memomori-app/shade/markdown/lib/codemirror/links'
import { unescapePipes } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export const linkBar = (
  openLink: (source: string, event: MouseEvent) => void,
) =>
  Prec.high(
    editorBar({
      label: 'Link',
      find: (state) =>
        state.selection.main.empty && completionStatus(state) === null
          ? linkAt(state)
          : null,
      build(group) {
        const [, edit] = group([
          {
            label: 'Open',
            run({ state }, event) {
              const link = linkAt(state)
              if (link)
                openLink(
                  unescapePipes(state.sliceDoc(link.from, link.to)),
                  event,
                )
            },
          },
          { label: 'Edit', run: askForLink },
          { label: 'Remove', run: removeLink },
        ]).buttons
        return ({ url }) => {
          edit!.style.display = url ? '' : 'none'
        }
      },
      place(view, { from, to }) {
        const box = boxAt(view, from, to)
        return box && { box }
      },
    }),
  )
