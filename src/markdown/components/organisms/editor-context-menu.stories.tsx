import { useRef } from 'react'
import { renderToHtml } from '@memomori-app/charon/parser'
import type { EditorView } from '@codemirror/view'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import {
  formatTool,
  insertGroup,
  tableMenus,
} from '@memomori-app/shade/markdown/test-fixtures/editor-tools'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const extensions = createExtensions(defaultEditorPreferences, {
  extensions: [
    liveView({ draw: drawHtml(renderToHtml), openLink: () => undefined }),
  ],
})

const NOTE =
  '# Watering plan\n\nRight-click to insert a link, an emoji or a table.\n'
const TABLE = '\n| Plant | Every |\n| --- | --- |\n| Fern | 2 days |\n'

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
      tableMenus={tableMenus}
      disabled={disabled}
      groups={onFormat ? [insertGroup, [formatTool(onFormat)]] : [insertGroup]}
    >
      <CodeEditor
        fileId="watering.md"
        doc={NOTE + TABLE}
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

export const InTable: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: '[MouseRight]',
      target: await canvas.findByText('2 days'),
    })
  },
}
