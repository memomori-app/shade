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
  editorBar({
    label: 'Link',
    find: (state) => (state.selection.main.empty ? linkAt(state) : null),
    groups: [
      {
        items: [
          {
            label: 'Open',
            run: ({ state }, event, { from, to }) =>
              openLink(unescapePipes(state.sliceDoc(from, to)), event),
          },
          { label: 'Edit', run: askForLink, isHidden: ({ url }) => !url },
          { label: 'Remove', run: removeLink },
        ],
      },
    ],
    place(view, { from, to }) {
      const box = boxAt(view, from, to)
      return box && { box }
    },
  })
