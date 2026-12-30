import type { Meta, StoryObj } from '@storybook/react-vite'
import { CsvSkeleton } from '@memomori-app/shade/file/components/atoms/csv-skeleton'

const meta = {
  title: 'Atoms/CsvSkeleton',
  component: CsvSkeleton,
  decorators: [
    (Story) => (
      <div className="flex h-96 flex-col">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CsvSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
