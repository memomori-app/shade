import { useMemo, useRef, useState } from 'react'
import type { Containers } from '@memomori-app/charon/containers'
import { escapeHtml } from '@memomori-app/charon/html'
import { createRenderer } from '@memomori-app/charon/parser'
import type { EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { MoveHorizontal, Ticket } from 'lucide-react'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import { LayoutMenu } from '@memomori-app/shade/markdown/components/organisms/layout-menu'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  liveView,
  type LayoutMenuRequest,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import {
  layoutChoice,
  layoutMenus,
  layoutTool,
  layoutTools,
  type LayoutNode,
} from '@memomori-app/shade/markdown/lib/layout-tools'

const containers: Containers = {
  ticket: {
    options: ['title', 'width'],
    draw: ({ options }) => ({
      tag: 'section',
      attributes: {
        style: `border: 1px dashed currentColor; border-radius: 8px; padding: 1rem; max-width: ${options.width === 'half' ? '50%' : 'none'}`,
      },
      before: `<strong data-option="title">${escapeHtml(options.title ?? 'Ticket')}</strong>`,
    }),
  },
  slider: null,
}

const note = `Click the ticket or its title and type.

::: ticket {title="Near bank"}
One coin, **both** ways.
:::

::: slider
This app turned the slider off, so it stays text.
:::
`

const renderer = createRenderer({ containers })
const groups = [
  [
    layoutTool(
      'Ticket',
      Ticket,
      'ticket',
      '::: ticket {title="Ticket"}\n\n:::',
    ),
    layoutTools.grid,
  ],
]
const optionsOf = (node: LayoutNode) =>
  node.name === 'ticket'
    ? [
        layoutChoice(node, 'Width', MoveHorizontal, 'width', [
          ['Full', null],
          ['Half', 'half'],
        ]),
      ]
    : undefined
const menus = (state: EditorState) => layoutMenus(state, optionsOf)

export default function FerryNote() {
  const viewRef = useRef<EditorView>(null)
  const [request, setRequest] = useState<LayoutMenuRequest | null>(null)
  const extensions = useMemo(
    () =>
      liveView({
        containers,
        draw: drawHtml(renderer.render),
        openLink: (link) => console.info('Open', link),
        openLayoutMenu: setRequest,
      }),
    [],
  )

  return (
    <>
      <EditorContextMenu viewRef={viewRef} groups={groups} layoutMenus={menus}>
        <MarkdownEditor
          containers={containers}
          doc={note}
          label="Ferry"
          lineWrapping
          viewRef={viewRef}
          extensions={extensions}
          className="h-full pt-4"
        />
      </EditorContextMenu>
      <LayoutMenu
        request={request}
        viewRef={viewRef}
        menus={menus}
        onClose={() => setRequest(null)}
      />
    </>
  )
}
