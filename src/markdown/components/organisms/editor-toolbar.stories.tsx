import { useRef } from 'react'
import { renderToHtml } from '@memomori-app/charon/parser'
import type { EditorView } from '@codemirror/view'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'
import {
  formatTool,
  toolbarGroups,
} from '@memomori-app/shade/markdown/test-fixtures/editor-tools'

import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

const live = liveView({
  draw: drawHtml(renderToHtml),
  openLink: (source) => console.info('Open', source),
})

const LINES = Array.from(
  { length: 30 },
  (_, index) => `Bed ${index + 1} needs water in the morning.`,
)
const doc = ['# Watering plan', ...LINES].join('\n\n')

function EditorWithToolbar({
  besideButton,
  isLive,
  onFormat,
}: {
  besideButton?: boolean
  isLive?: boolean
  onFormat?: () => void
}) {
  const view = useRef<EditorView>(null)
  return (
    <div className="h-96 overflow-y-auto border border-line">
      <MarkdownEditor
        fileId="watering.md"
        doc={doc}
        lineWrapping
        grow
        extensions={isLive ? live : undefined}
        viewRef={view}
        className="pt-4"
      />
      <EditorToolbar
        label="Formatting"
        viewRef={view}
        groups={
          onFormat ? [...toolbarGroups, [formatTool(onFormat)]] : toolbarGroups
        }
        besideButton={besideButton}
      />
    </div>
  )
}

const meta = {
  title: 'Organisms/EditorToolbar',
  component: EditorWithToolbar,
} satisfies Meta<typeof EditorWithToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFormat: Story = { args: { onFormat: fn() } }

export const BesideButton: Story = { args: { besideButton: true } }

export const Live: Story = { args: { isLive: true } }

export const HeadingMenu: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Heading' }))
  },
}

export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
