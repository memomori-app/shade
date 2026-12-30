import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ChoiceGroup } from '@memomori-app/shade/core/components/molecules/choice-group'

const meta = {
  title: 'Molecules/ChoiceGroup',
  component: ChoiceGroup,
  args: {
    label: 'Delete after',
    value: 30,
    options: [
      { value: 1, label: '1 day' },
      { value: 7, label: '1 week' },
      { value: 30, label: '30 days' },
      { value: 365, label: '1 year' },
    ],
    onValueChange: fn(),
  },
} satisfies Meta<typeof ChoiceGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
}
