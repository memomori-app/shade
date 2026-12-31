import { renderToHtml } from '@memomori-app/charon/parser'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

const plan = `# Watering plan

The fern wants water **every other day**. See [[plants]] for the rest.

- [x] Repot the fern
- [ ] Move the basil to the window

> Water in the morning, before the sun reaches the bed.

\`\`\`ts
const days = plants.map((plant) => plant.everyDays)
\`\`\`
`

const note = `---
tags: [garden, spring]
---

${plan}`

const properties = `---
title: Watering plan for the north balcony
subtitle: "Ferns: spring and summer"
status: draft
date: 2026-03-27
edited: 2026-03-27T07:18:26Z
plants: 12
indoors: false
shared: true
source: https://example.com/ferns/watering
tags: [garden, "north side", spring]
aliases:
  - Fern plan
  - 'Balcony: north'
care:
  water: every other day
  repotted: 2026-02-14
  soil:
    mix: peat
    acidity: 5.5
harvest:
  - name: Basil
    ready: true
  - name: Mint
    ready: false
summary: |
  Water in the morning.
  Skip a day after rain.
next:
---

`

const blocks = `${properties}${plan}
| Plant | Every |
| ----- | ----- |
| Fern  | 2 days |

$$
w = \\frac{d}{2}
$$

> [!tip] Feel the soil
> Dry to the first knuckle means water. #watering
`


const live = liveView({
  draw: drawHtml(renderToHtml),
  openLink: (source) => console.info('Open', source),
  openProperty: (path, value) => console.info('Open', path, value),
})

const meta = {
  title: 'Organisms/MarkdownEditor',
  component: MarkdownEditor,
  args: { label: 'Watering plan', doc: note, className: 'h-96' },
  argTypes: {
    extensions: { control: false },
    viewRef: { control: false },
  },
} satisfies Meta<typeof MarkdownEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Live: Story = { args: { doc: blocks, extensions: live } }
export const LiveBrokenFrontmatter: Story = {
  args: {
    doc: note.replace('tags:', 'title: Fern: spring\ntags:'),
    extensions: live,
  },
}
export const LiveUnclosedFrontmatter: Story = {
  args: { doc: note.replace(']\n---', ']'), extensions: live },
}
export const LineNumbersAndFolding: Story = {
  args: { lineNumbers: 'on', folding: true },
}
export const LongLinesWrapped: Story = {
  args: {
    doc: `# Notes\n\n${'A line that keeps going. '.repeat(20)}\n`,
    lineWrapping: true,
  },
}
export const ReadOnly: Story = { args: { readOnly: true } }
