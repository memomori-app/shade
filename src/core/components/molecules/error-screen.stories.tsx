import type { Meta, StoryObj } from '@storybook/react-vite'
import { ErrorScreen } from '@memomori-app/shade/core/components/molecules/error-screen'

const meta = {
  title: 'Molecules/ErrorScreen',
  component: ErrorScreen,
} satisfies Meta<typeof ErrorScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OwnWords: Story = {
  args: {
    title: 'This disk is not connected.',
    description: 'Connect it, then reload.',
  },
}
