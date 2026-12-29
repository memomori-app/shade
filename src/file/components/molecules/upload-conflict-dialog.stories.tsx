import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { UploadConflictDialog } from '@memomori-app/shade/file/components/molecules/upload-conflict-dialog'

const meta = {
  title: 'Molecules/UploadConflictDialog',
  component: UploadConflictDialog,
  args: {
    names: ['notes.md'],
    onChoose: fn(),
  },
} satisfies Meta<typeof UploadConflictDialog>

export default meta
type Story = StoryObj<typeof meta>

export const OneFile: Story = {}

export const SeveralFiles: Story = {
  args: { names: ['notes.md', 'photos/holiday.jpg', 'docs/report.pdf'] },
}

export const LongNames: Story = {
  args: { names: [`${'a'.repeat(180)}.md`] },
}
