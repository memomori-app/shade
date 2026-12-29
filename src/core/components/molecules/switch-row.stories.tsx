import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SwitchRow } from '@memomori-app/shade/core/components/molecules/switch-row'

const meta = {
  title: 'Molecules/SwitchRow',
  component: SwitchRow,
  args: { label: 'Line wrapping', checked: true, onCheckedChange: fn() },
} satisfies Meta<typeof SwitchRow>

export default meta
type Story = StoryObj<typeof meta>

export const On: Story = {}

export const Off: Story = { args: { checked: false } }

export const NestedDisabled: Story = {
  args: {
    label: 'Relative number',
    checked: false,
    disabled: true,
    indent: true,
  },
}
