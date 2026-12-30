import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextField } from '@memomori-app/shade/native/components/atoms/text-field'
import { Field } from '@memomori-app/shade/native/components/molecules/field'

const meta = {
  title: 'Molecules/Field',
  component: Field,
  args: { label: 'Name', children: <TextField defaultValue="Fern" /> },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Hint: Story = { args: { hint: 'Shown on the label.' } }
export const Invalid: Story = { args: { error: 'That name is taken.' } }
