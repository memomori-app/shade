import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const extensions = createExtensions(
  { ...defaultEditorPreferences, lineWrapping: true },
  { grow: true },
)

const LINES = Array.from(
  { length: 30 },
  (_, index) => `Bed ${index + 1} needs water in the morning.`,
)
const doc = ['# Watering plan', ...LINES].join('\n\n')

function EditorWithToolbar({
  besideButton,
  onFormat,
}: {
  besideButton?: boolean
  onFormat?: () => void
}) {
  const view = useRef<EditorView>(null)
  return (
    <div className="h-96 overflow-y-auto border border-line">
      <CodeEditor
        fileId="watering.md"
        doc={doc}
        extensions={extensions}
        viewRef={view}
        className="pt-4"
      />
      <EditorToolbar
        viewRef={view}
        onFormat={onFormat}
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
