import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from '@memomori-app/shade/native/components/atoms/progress-bar'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'

const meta = {
  title: 'Atoms/ProgressBar',
  component: ProgressBar,
  args: { label: 'Storage', ratio: 0.4 },
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Stack gap={3}>
      <ProgressBar {...args} />
      <ProgressBar {...args} thin />
      <ProgressBar {...args} ratio={0.95} danger />
    </Stack>
  ),
}
