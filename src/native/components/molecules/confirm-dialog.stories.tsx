import type { Meta, StoryObj } from '@storybook/react-vite'
import { ConfirmDialog } from '@memomori-app/shade/native/components/molecules/confirm-dialog'
import { fn } from 'storybook/test'

const meta = {
  title: 'Molecules/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: 'Delete ferns.md?',
    description: 'You cannot undo this.',
    confirmLabel: 'Delete',
    destructive: true,
    onClose: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const TypeToConfirm: Story = { args: { requireText: 'ferns' } }
export const Pending: Story = { args: { pending: true } }

export const Alternative: Story = {
  args: { alternative: { label: 'Archive instead', onSelect: fn() } },
}
