import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { SegmentedControl } from '@memomori-app/shade/native/components/atoms/segmented-control'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/SegmentedControl',
  component: SegmentedControl,
  args: {
    'aria-label': 'View',
    value: 'list',
    options: [
      { value: 'list', label: 'List' },
      { value: 'grid', label: 'Grid' },
    ],
    onValueChange: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <Flex>
        <SegmentedControl {...args} value={value} onValueChange={setValue} />
      </Flex>
    )
  },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
