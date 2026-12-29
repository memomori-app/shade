import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileConflictDialog } from '@memomori-app/shade/file/components/molecules/file-conflict-dialog'

const meta = {
  title: 'Molecules/FileConflictDialog',
  component: FileConflictDialog,
  args: {
    open: true,
    names: ['notes.md'],
    title: 'Files already exist',
    description:
      'Choose whether to keep both files or replace the current file.',
    cancelLabel: 'Cancel',
    onChoose: fn(),
  },
} satisfies Meta<typeof FileConflictDialog>

export default meta
type Story = StoryObj<typeof meta>

export const OneFile: Story = {}
export const RepeatedNames: Story = {
  args: { names: ['notes.md', 'notes.md'] },
}
export const LongNames: Story = { args: { names: [`${'a'.repeat(180)}.md`] } }
export const Pending: Story = { args: { pending: true } }
export const WithSkip: Story = { args: { onSkip: fn() } }
