import { useMemo, useRef, useState } from 'react'
import { renderToHtml } from '@memomori-app/charon/parser'
import type { EditorView } from '@codemirror/view'
import { LayoutGrid } from 'lucide-react'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import { LayoutMenu } from '@memomori-app/shade/markdown/components/organisms/layout-menu'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'

import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  liveView,
  type LayoutMenuRequest,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import {
  layoutMenus,
  layoutTools,
} from '@memomori-app/shade/markdown/lib/layout-tools'

const note = `Click a column, a step or a tab and type.

::: grid
::: column
## Saturday

The easy trail starts behind the **station**.

- [ ] Water
- [x] Map
:::
::: column
## Sunday

Longer and quieter.
:::
:::

::: steps
::: step {title="Pack" done}
Only what fits.
:::
::: step {title="Take the train"}
From platform 4.
:::
:::

::: tabs
::: tab {title="Food"}
| Shop | Price |
| ---- | ----- |
| Ito  | 900   |
:::
::: tab {title="Baths"}
The old one closes at nine.
:::
:::
`

const groups = [
  [{ label: 'Layout', Icon: LayoutGrid, items: Object.values(layoutTools) }],
]

export default function TripPlan() {
  const viewRef = useRef<EditorView>(null)
  const [request, setRequest] = useState<LayoutMenuRequest | null>(null)
  const extensions = useMemo(
    () =>
      liveView({
        draw: drawHtml(renderToHtml),
        openLink: (link) => console.info('Open', link),
        openLayoutMenu: setRequest,
      }),
    [],
  )

  return (
    <>
      <EditorContextMenu
        viewRef={viewRef}
        groups={groups}
        layoutMenus={layoutMenus}
      >
        <MarkdownEditor
          doc={note}
          label="Trip plan"
          lineWrapping
          viewRef={viewRef}
          extensions={extensions}
          className="h-full pt-4"
        />
      </EditorContextMenu>
      <LayoutMenu
        request={request}
        viewRef={viewRef}
        menus={layoutMenus}
        onClose={() => setRequest(null)}
      />
    </>
  )
}
