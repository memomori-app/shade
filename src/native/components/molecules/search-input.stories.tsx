import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { SearchInput } from '@memomori-app/shade/native/components/molecules/search-input'
import { fn } from 'storybook/test'

const meta = {
  title: 'Molecules/SearchInput',
  component: SearchInput,
  args: { value: '', label: 'Search plants', onChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <SearchInput
        {...args}
        placeholder="Search"
        value={value}
        onChange={setValue}
      />
    )
  },
} satisfies Meta<typeof SearchInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Loading: Story = { args: { value: 'fern', loading: true } }
