import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { RenameDialog } from '@memomori-app/shade/native/components/molecules/rename-dialog'

const meta = {
  title: 'Molecules/RenameDialog',
  component: RenameDialog,
  args: {
    open: true,
    name: 'garden/ferns.md',
    keepExtension: true,
    onSubmit: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof RenameDialog>

export default meta
type Story = StoryObj<typeof meta>

export const File: Story = {}
export const Directory: Story = {
  args: { name: 'garden', keepExtension: false },
}
export const Taken: Story = {
  args: { fieldError: 'A file with this name already exists.' },
}
