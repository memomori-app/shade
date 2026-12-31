import { renderToHtml } from '@memomori-app/charon/parser'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'

import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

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

const live = liveView({
  draw: drawHtml(renderToHtml),
  openLink: (link) => console.info('Open', link),
})

export default function LiveNote() {
  return (
    <MarkdownEditor
      doc={note}
      label="Watering plan"
      lineWrapping
      extensions={live}
      className="h-full pt-4"
    />
  )
}
