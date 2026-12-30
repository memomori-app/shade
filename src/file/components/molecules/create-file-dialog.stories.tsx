import type { Meta, StoryObj } from '@storybook/react-vite'
import { CreateFileDialog } from '@memomori-app/shade/file/components/molecules/create-file-dialog'

const meta = {
  title: 'Molecules/CreateFileDialog',
  component: CreateFileDialog,
  args: {
    title: 'New File',
    extension: '.md',
    defaultFileName: 'untitled.md',
    onSubmit: () => {},
    onClose: () => {},
  },
} satisfies Meta<typeof CreateFileDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFieldError: Story = {
  args: { fieldError: 'A file with that name already exists.' },
}

export const Pending: Story = { args: { pending: true } }

export const Drawing: Story = {
  args: {
    title: 'New Drawing',
    extension: '.excalidraw',
    defaultFileName: 'untitled.excalidraw',
  },
}
