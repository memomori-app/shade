import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Download, FolderInput, Pencil, Trash2 } from 'lucide-react'
import { RowHoverActions } from '@memomori-app/shade/file/components/molecules/row-hover-actions'

const meta = {
  title: 'Molecules/RowHoverActions',
  component: RowHoverActions,
  decorators: [
    (Story) => (
      <div className="group/row relative flex h-9 max-w-2xl items-center justify-between rounded px-2 text-sm hover:bg-surface-hover">
        notes.md
        <div className="relative">
          <Story />1 KB
        </div>
      </div>
    ),
  ],
  args: {
    actions: [
      {
        key: 'download',
        label: 'Download',
        icon: <Download size={16} />,
        onClick: fn(),
      },
      {
        key: 'move',
        label: 'Move',
        icon: <FolderInput size={16} />,
        onClick: fn(),
      },
      {
        key: 'delete',
        label: 'Delete',
        icon: <Trash2 size={16} />,
        onClick: fn(),
        danger: true,
      },
    ],
  },
  play: ({ canvas }) => canvas.queryAllByRole('button')[0]?.focus(),
} satisfies Meta<typeof RowHoverActions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const PendingAndDisabled: Story = {
  args: {
    actions: [
      {
        key: 'download',
        label: 'Download',
        icon: <Download size={16} />,
        onClick: fn(),
        pending: true,
      },
      {
        key: 'move',
        label: 'Move',
        icon: <FolderInput size={16} />,
        onClick: fn(),
        disabled: true,
      },
    ],
  },
}
export const RenameOnly: Story = {
  args: {
    actions: [
      {
        key: 'edit',
        label: 'Rename',
        icon: <Pencil size={16} />,
        onClick: fn(),
      },
    ],
  },
}
