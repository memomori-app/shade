import { renderToHtml } from '@memomori-app/charon/parser'
import { Heading, LayoutGrid, List } from 'lucide-react'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'

import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { selectionBar } from '@memomori-app/shade/markdown/lib/codemirror/selection-bar'
import { slashMenu } from '@memomori-app/shade/markdown/lib/codemirror/slash-menu'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { layoutTools } from '@memomori-app/shade/markdown/lib/layout-tools'

const note = `Select some words, or click the [link](https://example.com).

\`\`\`js
water(fern)
\`\`\`

Type / on the empty line below.

`

const extensions = [
  liveView({
    draw: drawHtml(renderToHtml),
    openLink: (link) => console.info('Open', link),
  }),
  selectionBar([
    editorTools.bold,
    editorTools.italic,
    editorTools.highlight,
    editorTools.link,
  ]),
  slashMenu([
    {
      label: 'Heading',
      Icon: Heading,
      items: [editorTools.heading1, editorTools.heading2],
    },
    {
      label: 'List',
      Icon: List,
      items: [editorTools.bulletList, editorTools.taskList],
    },
    { label: 'Insert', tools: [editorTools.table, editorTools.codeBlock] },
    {
      label: 'Container',
      Icon: LayoutGrid,
      items: Object.values(layoutTools),
    },
  ]),
]

export default function WritingTools() {
  return (
    <MarkdownEditor
      doc={note}
      label="Writing tools"
      lineWrapping
      extensions={extensions}
      className="h-full pt-12"
    />
  )
}
