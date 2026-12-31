import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import { renderToHtml } from '@memomori-app/charon/parser'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const note = `# Watering plan

Click a line to see its marks. **Bold**, *italic* and \`code\` hide theirs.

| Plant | Every  |
| :---- | -----: |
| Fern  | 2 days |
| Basil | 1 day  |

- [x] Fill the can
- [ ] Water the fern

$$
w = \\frac{pots}{days}
$$
`

const extensions = createExtensions(
  { ...defaultEditorPreferences, lineWrapping: true },
  {
    extensions: [
      liveView({
        draw: drawHtml(renderToHtml),
        openLink: (link) => console.info('Open', link),
      }),
    ],
  },
)

export default function LiveNote() {
  const viewRef = useRef<EditorView>(null)

  return (
    <CodeEditor
      doc={note}
      viewRef={viewRef}
      extensions={extensions}
      className="h-full pt-4"
    />
  )
}
