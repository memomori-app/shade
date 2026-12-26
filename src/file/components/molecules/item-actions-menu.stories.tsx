import type { Meta, StoryObj } from '@storybook/react-vite'
import { FolderInput, Pencil, Trash2 } from 'lucide-react'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const actions: MenuAction[] = [
  {
    key: 'rename',
    label: 'Rename',
    icon: <Pencil size={16} />,
    onClick: () => {},
  },
  {
    key: 'move',
    label: 'Move',
    icon: <FolderInput size={16} />,
    onClick: () => {},
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: () => {},
    danger: true,
    separatorBefore: true,
  },
]

const meta = {
  title: 'Molecules/ItemActionsMenu',
  component: ItemActionsMenu,
  args: {
    actions,
    className:
      'flex items-center gap-2 px-2 py-2 rounded hover:bg-surface-hover',
    kebabClassName:
      'flex items-center justify-center size-8 rounded text-muted cursor-pointer',
    kebabIconSize: 16,
    selecting: false,
    onSelect: () => {},
    onOpen: () => {},
    children: (kebab) => (
      <>
        <span className="flex-1">notes.md</span>
        {kebab}
      </>
    ),
  },
} satisfies Meta<typeof ItemActionsMenu>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}

export const Selecting: Story = { args: { selecting: true } }
export const Editing: Story = { args: { editing: true } }
export const NoActions: Story = { args: { actions: [] } }

export const PendingAction: Story = {
  args: { actions: [{ ...actions[0], pending: true }, actions[1], actions[2]] },
}
