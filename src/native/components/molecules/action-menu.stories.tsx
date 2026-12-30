import type { Meta, StoryObj } from '@storybook/react-vite'
import Copy from 'lucide-react-native/icons/copy'
import Ellipsis from 'lucide-react-native/icons/ellipsis'
import Trash from 'lucide-react-native/icons/trash-2'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import { ActionMenu } from '@memomori-app/shade/native/components/molecules/action-menu'
import { fn } from 'storybook/test'

const meta = {
  title: 'Molecules/ActionMenu',
  component: ActionMenu,
  args: {
    title: 'ferns.md',
    actions: [
      { key: 'copy', label: 'Duplicate', Icon: Copy, onPress: fn() },
      {
        key: 'delete',
        label: 'Delete',
        Icon: Trash,
        danger: true,
        separatorBefore: true,
        onPress: fn(),
      },
    ],
    trigger: (open) => (
      <IconButton label="Actions" Icon={Ellipsis} onPress={open} />
    ),
  },
} satisfies Meta<typeof ActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
