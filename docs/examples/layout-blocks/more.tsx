import { renderToHtml } from '@memomori-app/charon/parser'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'

import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

const note = `::: accordion
::: panel {title="Is it cold?" open}
Yes, in the evening.
:::
::: panel {title="Are dogs allowed?"}
On the lower path.
:::
:::

::: slider {show="2"}
::: slide
![A boat at dusk](/boat-dusk.svg)
:::
::: slide
![A boat at night](/boat-night.svg)
:::
::: slide
![A boat at dawn](/boat-dawn.svg)
:::
:::

::: stack {direction="horizontal" justify="between"}
::: item
First
:::
::: item
Second
:::
::: item
Third
:::
:::

::: alert {type="warning"}
Take the later ferry.
:::

::: spoiler {title="Who stole the pie?"}
The dog.
:::
`

const live = liveView({
  draw: drawHtml(renderToHtml),
  openLink: (link) => console.info('Open', link),
})

export default function MoreBlocks() {
  return (
    <MarkdownEditor
      doc={note}
      label="More blocks"
      lineWrapping
      extensions={live}
      className="h-full pt-4"
    />
  )
}
