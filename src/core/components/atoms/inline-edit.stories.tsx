import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { InlineEdit } from '@memomori-app/shade/core/components/atoms/inline-edit'

const meta = {
  title: 'Atoms/InlineEdit',
  component: InlineEdit,
  args: {
    defaultValue: 'watering',
    selectOnFocus: true,
    onCommit: fn(),
    onCancel: fn(),
  },
  render: function Render(args) {
    const [name, setName] = useState(args.defaultValue)
    const [editing, setEditing] = useState(true)
    if (!editing)
      return (
        <Button variant="ghost" onClick={() => setEditing(true)}>
          {name || args.placeholder}
        </Button>
      )
    return (
      <InlineEdit
        {...args}
        defaultValue={name}
        onCommit={(value) => {
          args.onCommit(value)
          setName(value)
          setEditing(false)
        }}
        onCancel={() => {
          args.onCancel()
          setEditing(false)
        }}
      />
    )
  },
} satisfies Meta<typeof InlineEdit>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Empty: Story = {
  args: {
    defaultValue: '',
    selectOnFocus: false,
    placeholder: 'New directory',
  },
}
export const Small: Story = { args: { size: 'sm' } }
export const Disabled: Story = { args: { disabled: true } }
