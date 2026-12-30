import type { Meta, StoryObj } from '@storybook/react-vite'
import { PdfSkeleton } from '@memomori-app/shade/file/components/atoms/pdf-skeleton'

const meta = {
  title: 'Atoms/PdfSkeleton',
  component: PdfSkeleton,
  decorators: [
    (Story) => (
      <div className="bg-surface-subtle">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PdfSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Zoomed: Story = { args: { width: 480 } }
