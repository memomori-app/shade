import type { Meta, StoryObj } from '@storybook/react-vite'
import { HardDrive } from 'lucide-react'
import { fn } from 'storybook/test'
import { DirectoryTree } from '@memomori-app/shade/file/components/organisms/directory-tree'
import { createTreeStore } from '@memomori-app/shade/file/state/contexts/tree-store'
import { useDirectories } from '@memomori-app/shade/file/test-fixtures/directories'

const garden = () =>
  createTreeStore({
    id: 'Garden/Beds',
    path: 'Garden/Beds',
    ancestorIds: ['Garden'],
  })

const settled = { isLoading: false, isError: false, refetch: fn() }

const meta = {
  title: 'Organisms/DirectoryTree',
  component: DirectoryTree,
  args: { tree: { store: garden() }, useDirectories },
} satisfies Meta<typeof DirectoryTree>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OwnIconsWithoutRoot: Story = {
  args: {
    tree: { store: garden(), hideRoot: true },
    renderIcon: ({ path }) =>
      path.includes('/') ? undefined : <HardDrive size={16} />,
  },
}

export const Empty: Story = {
  args: {
    tree: { store: createTreeStore(null) },
    useDirectories: () => ({ ...settled, data: [] }),
  },
}

export const Loading: Story = {
  args: { useDirectories: () => ({ ...settled, isLoading: true }) },
}

export const Failed: Story = {
  args: { useDirectories: () => ({ ...settled, isError: true }) },
}
