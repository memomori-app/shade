import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ContextMenu } from '@base-ui/react/context-menu'
import { Menu } from '@base-ui/react/menu'
import { Copy, Link, Pencil, Star, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import {
  ContextMenuPopup,
  MenuActions,
  MenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'

const meta = {
  title: 'Atoms/Menu',
  component: MenuActions,
  args: {
    actions: [
      {
        key: 'rename',
        label: 'Rename',
        icon: <Pencil size={16} />,
        trailing: (
          <span className="ml-auto">
            <Kbd>F2</Kbd>
          </span>
        ),
        onClick: fn(),
      },
      {
        key: 'star',
        label: 'Star',
        icon: <Star size={16} />,
        onClick: fn(),
        pending: true,
      },
      {
        key: 'copy',
        label: 'Copy',
        icon: <Copy size={16} />,
        onClick: fn(),
        disabled: true,
      },
      {
        key: 'copy-link',
        label: 'Copy link',
        doneLabel: 'Link copied',
        icon: <Link size={16} />,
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
    ],
  },
  argTypes: { actions: { control: false } },
} satisfies Meta<typeof MenuActions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Menu.Root defaultOpen>
      <Menu.Trigger render={<Button variant="outline" size="sm" />}>
        Actions
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-overlay" align="start" sideOffset={4}>
          <MenuPopup>
            <MenuActions {...args} />
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  ),
}

export const RightClick: Story = {
  render: (args) => (
    <ContextMenu.Root>
      <ContextMenu.Trigger className="flex h-40 items-center justify-center border border-dashed border-line-strong text-sm text-muted">
        Right-click here
      </ContextMenu.Trigger>
      <ContextMenuPopup>
        <MenuActions {...args} />
      </ContextMenuPopup>
    </ContextMenu.Root>
  ),
}
