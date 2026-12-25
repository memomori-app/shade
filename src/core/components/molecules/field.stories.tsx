import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Field } from '@memomori-app/shade/core/components/molecules/field'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'

const meta = {
  title: 'Molecules/Field',
  component: Field,
  args: { label: 'Name', children: <TextField defaultValue="garden" /> },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}

export const WithHint: Story = { args: { hint: 'Letters and dashes only.' } }

export const WithError: Story = {
  args: { hint: 'Letters and dashes only.', error: 'That name is taken.' },
}

export const WithAction: Story = {
  args: {
    action: (
      <Button variant="ghost" size="sm">
        Suggest
      </Button>
    ),
  },
}

export const HiddenLabel: Story = { args: { labelHidden: true } }
