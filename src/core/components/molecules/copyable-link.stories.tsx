import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyableLink } from '@memomori-app/shade/core/components/molecules/copyable-link'

const meta = {
  title: 'Molecules/CopyableLink',
  component: CopyableLink,
  args: {
    url: 'https://example.com/s/tok123',
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CopyableLink>

export default meta
type Story = StoryObj<typeof meta>

export const Short: Story = {}

export const LongCutInTheMiddle: Story = {
  args: { url: 'https://example.com/s/Yq3v0dTnQe2Lw8kB5mXa1c' },
}
