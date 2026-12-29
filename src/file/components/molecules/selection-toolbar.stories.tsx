import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Download, FolderInput, Trash2, Undo2 } from 'lucide-react'
import { SelectionToolbar } from '@memomori-app/shade/file/components/molecules/selection-toolbar'
import type { SelectionAction } from '@memomori-app/shade/file/state/domain/list-entry'

const actions: SelectionAction[] = [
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
]

const meta = {
  title: 'Molecules/SelectionToolbar',
  component: SelectionToolbar,
  args: { count: 3, onClear: fn(), actions },
} satisfies Meta<typeof SelectionToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SingleItem: Story = { args: { count: 1 } }

export const Pending: Story = {
  args: { actions: [actions[0], { ...actions[1], pending: true }, actions[2]] },
}
export const Deleted: Story = {
  args: {
    actions: [
      {
        key: 'restore',
        label: 'Restore',
        icon: <Undo2 size={16} />,
        onClick: fn(),
      },
      {
        key: 'destroy',
        label: 'Delete forever',
        icon: <Trash2 size={16} />,
        onClick: fn(),
        danger: true,
      },
    ],
  },
}
export const WholeFolderSelected: Story = {
  args: { count: 1203 },
}
