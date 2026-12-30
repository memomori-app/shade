import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  TableSkeleton,
  Skeleton,
  SkeletonRows,
} from '@memomori-app/shade/core/components/atoms/skeleton'

const meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  args: {
    width: 48,
    height: 4,
  },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Rows: Story = { render: () => <SkeletonRows rowHeight={44} /> }
export const LargeRows: Story = {
  render: () => <SkeletonRows count={4} rowHeight={68} />,
}
export const Table: Story = { render: () => <TableSkeleton rows={4} /> }
