import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from '@memomori-app/shade/native/components/atoms/checkbox'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  args: { label: 'Watered', checked: false, onCheckedChange: fn() },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  render: (args) => (
    <Stack gap={3}>
      <Checkbox {...args} />
      <Checkbox {...args} checked />
      <Checkbox {...args} indeterminate />
      <Checkbox {...args} checked disabled />
      <Checkbox {...args} checked labelHidden />
    </Stack>
  ),
}
