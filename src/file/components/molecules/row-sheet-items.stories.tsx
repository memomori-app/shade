import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Download, FolderInput, Trash2 } from 'lucide-react'
import { RowSheetItems } from '@memomori-app/shade/file/components/molecules/row-sheet-items'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const actions: MenuAction[] = [
  {
    key: 'download',
    label: 'Download',
    icon: <Download size={20} />,
    onClick: fn(),
  },
  {
    key: 'move',
    label: 'Move',
    icon: <FolderInput size={20} />,
    onClick: fn(),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={20} />,
    onClick: fn(),
    danger: true,
    separatorBefore: true,
  },
]

const meta = {
  title: 'Molecules/RowSheetItems',
  component: RowSheetItems,
  decorators: [
    (Story) => (
      <div className="flex flex-col w-72 p-2 rounded-lg bg-surface">
        <Story />
      </div>
    ),
  ],
  args: { getActions: () => actions, onClose: fn() },
} satisfies Meta<typeof RowSheetItems>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const PendingAndDisabled: Story = {
  args: {
    getActions: () => [
      { ...actions[0], pending: true },
      { ...actions[1], disabled: true },
      actions[2],
    ],
  },
}
