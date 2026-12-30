import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Select } from '@memomori-app/shade/native/components/atoms/select'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/Select',
  component: Select,
  args: {
    label: 'Sort by',
    value: 'name',
    options: [
      { value: 'name', label: 'Name' },
      { value: 'updated', label: 'Last updated' },
      { value: 'size', label: 'Size' },
    ],
    onValueChange: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <Flex>
        <Select {...args} value={value} onValueChange={setValue} />
      </Flex>
    )
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Placeholder: Story = {
  args: { value: null, placeholder: 'Pick one' },
}

export const Disabled: Story = { args: { disabled: true } }
