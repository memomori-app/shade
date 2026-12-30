import type { Meta, StoryObj } from '@storybook/react-vite'
import Leaf from 'lucide-react-native/icons/leaf'
import { Message } from '@memomori-app/shade/native/components/atoms/message'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/Message',
  component: Message,
  args: { title: 'No plants yet', description: 'Add one to get started.' },
} satisfies Meta<typeof Message>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithIcon: Story = { args: { Icon: Leaf } }

export const Retry: Story = {
  args: {
    title: 'Couldn’t load the plants',
    description: 'You’re offline.',
    onRetry: fn(),
  },
}
