import type { Meta, StoryObj } from '@storybook/react-vite'
import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'

const meta = {
  title: 'Atoms/DocumentSkeleton',
  component: DocumentSkeleton,
  decorators: [
    (Story) => (
      <div className="flex min-h-[600px] bg-surface-subtle">
        <div className="mx-auto w-full max-w-4xl bg-surface">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof DocumentSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Prose: Story = {}
export const Code: Story = { args: { variant: 'code' } }
export const Cover: Story = {
  args: { cover: true },
  decorators: [
    (Story) => (
      <div className="relative h-64">
        <Story />
      </div>
    ),
  ],
}
