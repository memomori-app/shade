import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/SegmentedControl',
  component: SegmentedControl<string>,
  args: {
    value: 'right',
    options: [
      { value: 'left', label: 'Left' },
      { value: 'right', label: 'Right' },
      { value: 'off', label: 'Off' },
    ],
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <Flex>
        <Story />
      </Flex>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <SegmentedControl
        {...args}
        onValueChange={(value) => {
          args.onValueChange(value)
          updateArgs({ value })
        }}
      />
    )
  },
} satisfies Meta<typeof SegmentedControl<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const TwoOptions: Story = {
  args: {
    value: 'month',
    options: [
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year' },
    ],
  },
}
