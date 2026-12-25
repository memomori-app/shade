import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from '@memomori-app/shade/core/components/atoms/progress-bar'

const meta = {
  title: 'Atoms/ProgressBar',
  component: ProgressBar,
  args: { label: 'Uploading', ratio: 0.4 },
  argTypes: {
    ratio: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Thin: Story = { args: { thin: true } }
export const Empty: Story = { args: { ratio: 0 } }
export const Full: Story = { args: { ratio: 1 } }
export const Danger: Story = {
  args: {
    label: 'Storage',
    ratio: 0.95,
    valueText: '1.9 GB of 2 GB used',
    danger: true,
  },
}
