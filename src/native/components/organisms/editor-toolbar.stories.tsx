import type { Meta, StoryObj } from '@storybook/react-vite'
import { EditorToolbar } from '@memomori-app/shade/native/components/organisms/editor-toolbar'
import { editorTools } from '@memomori-app/shade/native/lib/editor-tools'

const { undo, redo, bold, italic, link, bulletList, taskList, heading1 } =
  editorTools

const meta = {
  title: 'Organisms/EditorToolbar',
  component: EditorToolbar,
  args: {
    editorRef: { current: null },
    label: 'Formatting',
    groups: [
      [undo, redo],
      [bold, italic, link],
      [heading1, bulletList, taskList],
    ],
  },
} satisfies Meta<typeof EditorToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
