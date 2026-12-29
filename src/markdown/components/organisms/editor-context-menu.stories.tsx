import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import {
  formatTool,
  insertGroup,
} from '@memomori-app/shade/markdown/test-fixtures/editor-tools'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const extensions = createExtensions(defaultEditorPreferences)

function EditorWithMenu({
  disabled,
  onFormat,
}: {
  disabled?: boolean
  onFormat?: () => void
}) {
  const view = useRef<EditorView>(null)
  return (
    <EditorContextMenu
      viewRef={view}
      disabled={disabled}
      groups={onFormat ? [insertGroup, [formatTool(onFormat)]] : [insertGroup]}
    >
      <CodeEditor
        fileId="watering.md"
        doc={
          '# Watering plan\n\nRight-click to insert a link, an emoji or a table.\n'
        }
        extensions={extensions}
        viewRef={view}
        className="h-80 border border-line py-4"
      />
    </EditorContextMenu>
  )
}

const meta = {
  title: 'Organisms/EditorContextMenu',
  component: EditorWithMenu,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: '[MouseRight]',
      target: canvas.getByRole('textbox'),
    })
  },
} satisfies Meta<typeof EditorWithMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFormat: Story = { args: { onFormat: fn() } }

export const Disabled: Story = { args: { disabled: true } }
