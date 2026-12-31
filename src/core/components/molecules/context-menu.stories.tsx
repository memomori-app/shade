import type { Meta, StoryObj } from '@storybook/react-vite'
import { File, FolderPlus } from 'lucide-react'
import { fn } from 'storybook/test'
import { Center } from '@memomori-app/shade/core/components/atoms/center'
import { ContextMenu } from '@memomori-app/shade/core/components/molecules/context-menu'

const meta = {
  title: 'Molecules/ContextMenu',
  component: ContextMenu,
  args: {
    actions: [
      {
        key: 'file',
        label: 'Upload file',
        icon: <File size={16} />,
        onClick: fn(),
      },
      {
        key: 'directory',
        label: 'New directory',
        icon: <FolderPlus size={16} />,
        onClick: fn(),
        separatorBefore: true,
      },
    ],
    children: (
      <div className="flex h-48 rounded-lg border border-dashed border-line-strong text-muted">
        <Center fill>Right-click here</Center>
      </div>
    ),
  },
} satisfies Meta<typeof ContextMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
