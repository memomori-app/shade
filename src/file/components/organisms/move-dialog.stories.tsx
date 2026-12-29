import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DirectoryTree } from '@memomori-app/shade/file/components/organisms/directory-tree'
import { MoveDialog } from '@memomori-app/shade/file/components/organisms/move-dialog'
import { useDirectories } from '@memomori-app/shade/file/test-fixtures/directories'

const meta = {
  title: 'Organisms/MoveDialog',
  component: MoveDialog,
  args: {
    open: true,
    pending: false,
    creating: false,
    onClose: fn(),
    onSubmit: fn(),
    onCreate: fn(),
    renderTree: (tree) => (
      <DirectoryTree tree={tree} useDirectories={useDirectories} />
    ),
  },
} satisfies Meta<typeof MoveDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InADirectory: Story = {
  args: { currentDirectory: { id: 'Garden', name: 'Garden', path: 'Garden' } },
}

export const Moving: Story = { args: { ...InADirectory.args, pending: true } }
