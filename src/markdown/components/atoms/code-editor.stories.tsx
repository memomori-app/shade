import { useRef } from 'react'
import { renderToHtml } from '@memomori-app/charon/parser'
import type { EditorView } from '@codemirror/view'
import type { Meta, StoryObj } from '@storybook/react-vite'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import {
  configureLanguage,
  createCodeExtensions,
} from '@memomori-app/shade/markdown/lib/codemirror/code-extensions'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import {
  defaultEditorPreferences,
  type EditorPreferences,
} from '@memomori-app/shade/markdown/state/domain/editor-preferences'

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

const code = `type Plant = { name: string; everyDays: number }

export function due(plants: Plant[], day: number) {
  // Day 0 is the day everything was last watered.
  return plants.filter(({ everyDays }) => day % everyDays === 0)
}
`

const live = liveView({
  draw: drawHtml(renderToHtml),
  openLink: (source) => console.info('Open', source),
  openProperty: (path, value) => console.info('Open', path, value),
})

function Editor({
  fileName,
  doc,
  isLive = false,
  readOnly = false,
  preferences,
}: {
  fileName: string
  doc: string
  isLive?: boolean
  readOnly?: boolean
  preferences?: Partial<EditorPreferences>
}) {
  const view = useRef<EditorView>(null)
  const isNote = fileName.endsWith('.md')
  const create = isNote ? createExtensions : createCodeExtensions
  return (
    <CodeEditor
      fileId={fileName}
      doc={doc}
      viewRef={view}
      extensions={create(
        { ...defaultEditorPreferences, ...preferences },
        { readOnly, extensions: isLive ? [live] : [] },
      )}
      onMount={() => {
        if (!isNote && view.current)
          void configureLanguage(view.current, fileName)
      }}
      className="h-96"
    />
  )
}

const meta = {
  title: 'Atoms/CodeEditor',
  component: Editor,
  args: { fileName: 'watering.md', doc: note },
  argTypes: {
    fileName: { control: false },
    isLive: { control: false },
    readOnly: { control: false },
    preferences: { control: false },
  },
} satisfies Meta<typeof Editor>

export default meta
type Story = StoryObj<typeof meta>

export const Markdown: Story = {}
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

export const Live: Story = { args: { doc: blocks, isLive: true } }
export const LiveBrokenFrontmatter: Story = {
  args: {
    doc: note.replace('tags:', 'title: Fern: spring\ntags:'),
    isLive: true,
  },
}
export const LiveUnclosedFrontmatter: Story = {
  args: { doc: note.replace(']\n---', ']'), isLive: true },
}
export const Code: Story = { args: { fileName: 'due.ts', doc: code } }
export const LineNumbersAndFolding: Story = {
  args: { preferences: { lineNumber: true, gutter: true } },
}
export const Vim: Story = {
  args: {
    preferences: { vimMode: true, lineNumber: true, relativeNumber: true },
  },
}
export const LongLines: Story = {
  args: { doc: `# Notes\n\n${'A line that keeps going. '.repeat(20)}\n` },
}
export const LongLinesWrapped: Story = {
  args: { ...LongLines.args, preferences: { lineWrapping: true } },
}
export const ReadOnly: Story = { args: { readOnly: true } }
export const Empty: Story = { args: { doc: '' } }
