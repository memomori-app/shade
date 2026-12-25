import type { Meta, StoryObj } from '@storybook/react-vite'
import { LoadingState } from '@memomori-app/shade/core/components/atoms/loading-state'

const meta = {
  title: 'Atoms/LoadingState',
  component: LoadingState,
  decorators: [
    (Story) => (
      <div className="flex h-64 border border-line">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoadingState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
