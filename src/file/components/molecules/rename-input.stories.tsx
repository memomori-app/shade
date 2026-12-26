import type { Meta, StoryObj } from '@storybook/react-vite'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'

const meta = {
  title: 'Molecules/RenameInput',
  component: RenameInput,
  args: {
    name: 'Invoices',
    onSubmit: () => {},
    onCancel: () => {},
  },
} satisfies Meta<typeof RenameInput>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const KeepExtension: Story = {
  args: { name: 'meeting-notes.md', keepExtension: true },
}

export const Drawing: Story = {
  args: { name: 'floorplan.excalidraw', keepExtension: true },
}
