import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ColumnHeader } from '@memomori-app/shade/file/components/atoms/column-header'

const meta = {
  title: 'Atoms/ColumnHeader',
  component: ColumnHeader,
  args: { label: 'Name', field: 'file_name', onSort: fn() },
} satisfies Meta<typeof ColumnHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const SortedAscending: Story = {
  args: { sortBy: 'file_name', sortDir: 'asc' },
}
export const SortedDescending: Story = {
  args: { sortBy: 'file_name', sortDir: 'desc' },
}
export const InactiveColumn: Story = {
  args: {
    label: 'Updated',
    field: 'updated_at',
    sortBy: 'file_name',
    sortDir: 'desc',
  },
}
