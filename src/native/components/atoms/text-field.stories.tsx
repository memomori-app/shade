import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextField } from '@memomori-app/shade/native/components/atoms/text-field'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/TextField',
  component: TextField,
  args: { 'aria-label': 'Name', placeholder: 'Fern', onChangeText: fn() },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const States: Story = {
  render: (args) => (
    <Stack gap={3}>
      <TextField {...args} defaultValue="Fern" />
      <TextField {...args} defaultValue="Fern" suffix=".md" />
      <TextField {...args} defaultValue="Fern" disabled />
    </Stack>
  ),
}
