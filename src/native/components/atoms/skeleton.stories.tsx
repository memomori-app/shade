import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Skeleton,
  SkeletonRows,
} from '@memomori-app/shade/native/components/atoms/skeleton'

const meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  args: { width: 40, height: 4 },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Rows: Story = {
  render: () => <SkeletonRows count={4} rowHeight={60} />,
}
