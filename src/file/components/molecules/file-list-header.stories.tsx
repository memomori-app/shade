import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileListHeader } from '@memomori-app/shade/file/components/molecules/file-list-header'
import { SIZE_COLUMN } from '@memomori-app/shade/file/state/domain/columns'
import { DELETED_COLUMN } from '@memomori-app/shade/file/test-fixtures/deleted-column'

const meta = {
  title: 'Molecules/FileListHeader',
  component: FileListHeader,
  args: { sortBy: 'updated_at', sortDir: 'desc', onSort: fn() },
  globals: { viewport: { value: 'laptop', isRotated: false } },
  decorators: [
    (Story) => (
      <div className="lg:px-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileListHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SortedByName: Story = {
  args: { sortBy: 'file_name', sortDir: 'asc' },
}
export const Deleted: Story = {
  args: { columns: [DELETED_COLUMN, SIZE_COLUMN], sortBy: 'deleted_at' },
}

export const Selecting: Story = {
  args: { selecting: true, allSelected: false, onToggleSelectAll: fn() },
}

export const AllSelected: Story = {
  args: { selecting: true, allSelected: true, onToggleSelectAll: fn() },
}
