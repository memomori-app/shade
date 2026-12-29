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

const note = `---
tags: [garden, spring]
---

# Watering plan

The fern wants water **every other day**. See [[plants]] for the rest.

- [x] Repot the fern
- [ ] Move the basil to the window

> Water in the morning, before the sun reaches the bed.

\`\`\`ts
const days = plants.map((plant) => plant.everyDays)
\`\`\`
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
const blocks = `${note}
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
