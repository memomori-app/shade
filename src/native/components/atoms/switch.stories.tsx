import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Switch } from '@memomori-app/shade/native/components/atoms/switch'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/Switch',
  component: Switch,
  args: { 'aria-label': 'Reminders', checked: false, onCheckedChange: fn() },
  render: function Render(args) {
    const [checked, setChecked] = useState(args.checked)
    return <Switch {...args} checked={checked} onCheckedChange={setChecked} />
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { checked: true } }

export const Disabled: Story = {
  render: (args) => (
    <Flex gap={3}>
      <Switch {...args} disabled checked={false} />
      <Switch {...args} disabled checked />
    </Flex>
  ),
}
