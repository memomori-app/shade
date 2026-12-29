import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'

const meta = {
  title: 'Molecules/SearchInput',
  component: SearchInput,
  args: {
    label: 'Search files',
    placeholder: 'Search all files',
    value: '',
    onChange: fn(),
  },
  argTypes: { value: { control: false } },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <SearchInput
        {...args}
        value={value}
        onChange={(next) => {
          args.onChange(next)
          setValue(next)
        }}
      />
    )
  },
} satisfies Meta<typeof SearchInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Loading: Story = {
  args: { value: 'quarterly report', loading: true },
}

export const CustomPlaceholder: Story = {
  args: { placeholder: 'Search the archive' },
}
