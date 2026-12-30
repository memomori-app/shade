import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, Pencil, Trash2 } from 'lucide-react'
import { TitleActionsMenu } from '@memomori-app/shade/file/components/molecules/title-actions-menu'

const meta = {
  title: 'Molecules/TitleActionsMenu',
  component: TitleActionsMenu,
  decorators: [
    (Story) => (
      <div className="flex w-72">
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'notes.md',
    label: 'File actions',
    actions: [
      {
        key: 'edit',
        label: 'Rename',
        icon: <Pencil size={16} />,
        onClick: () => {},
      },
      {
        key: 'download',
        label: 'Download',
        icon: <Download size={16} />,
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
    ],
  },
} satisfies Meta<typeof TitleActionsMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongTitle: Story = {
  args: {
    title:
      'a-very-long-note-name-that-will-never-fit-on-a-phone-screen-2026-11-16.md',
  },
}

export const NoActions: Story = { args: { actions: [] } }
