import type { Meta, StoryObj } from '@storybook/react-vite'
import { ToastList } from '@memomori-app/shade/native/components/molecules/toast-list'
import { fn } from 'storybook/test'

const meta = {
  title: 'Molecules/ToastList',
  component: ToastList,
  args: {
    onDismiss: fn(),
    toasts: [
      { id: 1, message: 'Link copied' },
      {
        id: 2,
        message: 'Couldn’t move ferns.md',
        description: 'You’re offline. Connect and move it again.',
      },
      {
        id: 3,
        message: 'Moved to trash',
        action: { label: 'Undo', onClick: fn() },
      },
    ],
  },
} satisfies Meta<typeof ToastList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
