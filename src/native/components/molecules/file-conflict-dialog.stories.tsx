import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileConflictDialog } from '@memomori-app/shade/native/components/molecules/file-conflict-dialog'

const meta = {
  title: 'Molecules/FileConflictDialog',
  component: FileConflictDialog,
  args: {
    open: true,
    title: 'Some files already exist',
    description: 'Files with these names are already in this folder.',
    names: ['photos/beach.png', 'photos/sunset.png'],
    cancelLabel: 'Cancel upload',
    onChoose: fn(),
    onSkip: fn(),
  },
} satisfies Meta<typeof FileConflictDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithoutSkip: Story = { args: { onSkip: undefined } }
