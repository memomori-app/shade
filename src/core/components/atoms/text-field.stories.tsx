import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'

const meta = {
  title: 'Atoms/TextField',
  component: TextField,
  args: {
    'aria-label': 'Name',
    defaultValue: 'notes.md',
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Placeholder: Story = {
  args: { defaultValue: '', placeholder: 'Untitled' },
}
export const Suffix: Story = { args: { defaultValue: 'garden', suffix: '.md' } }
export const Invalid: Story = { args: { 'aria-invalid': true } }
export const Disabled: Story = { args: { disabled: true } }
