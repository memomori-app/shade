import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { NameDialog } from '@memomori-app/shade/core/components/molecules/name-dialog'

const meta = {
  title: 'Molecules/NameDialog',
  component: NameDialog,
  args: {
    open: true,
    title: 'New directory',
    placeholder: 'Directory name',
    submitLabel: 'Create',
    pending: false,
    onClose: fn(),
    onSubmit: fn(),
  },
} satisfies Meta<typeof NameDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Rename: Story = {
  args: {
    title: 'Rename directory',
    submitLabel: 'Save',
    defaultValue: 'Projects',
  },
}

export const Pending: Story = { args: { pending: true } }

export const FieldError: Story = {
  args: {
    defaultValue: 'Projects',
    fieldError: 'A directory with that name already exists',
  },
}
