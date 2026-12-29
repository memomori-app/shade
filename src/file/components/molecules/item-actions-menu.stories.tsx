import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FolderInput, Pencil, Trash2 } from 'lucide-react'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const actions: MenuAction[] = [
  {
    key: 'rename',
    label: 'Rename',
    icon: <Pencil size={16} />,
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
    onSelect: fn(),
    onOpen: fn(),
    children: (kebab) => (
      <>
        <span className="flex-1">notes.md</span>
        {kebab}
      </>
    ),
  },
  globals: { viewport: { value: 'laptop', isRotated: false } },
} satisfies Meta<typeof ItemActionsMenu>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}

export const RightClick: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: '[MouseRight]',
      target: canvas.getByText('notes.md'),
    })
  },
}

export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const Selecting: Story = { args: { selecting: true } }
export const Editing: Story = { args: { editing: true } }
export const NoActions: Story = { args: { actions: [] } }

export const PendingAction: Story = {
  play: RightClick.play,
  args: { actions: [{ ...actions[0], pending: true }, actions[1], actions[2]] },
}
