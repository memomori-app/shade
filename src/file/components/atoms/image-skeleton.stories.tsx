import type { Meta, StoryObj } from '@storybook/react-vite'
import { ImageSkeleton } from '@memomori-app/shade/file/components/atoms/image-skeleton'

const meta = {
  title: 'Atoms/ImageSkeleton',
  component: ImageSkeleton,
  decorators: [
    (Story) => (
      <div className="flex h-96 flex-col bg-surface-subtle">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ImageSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const UnknownSize: Story = {}
export const Tall: Story = { args: { size: { width: 1200, height: 3000 } } }
export const Small: Story = { args: { size: { width: 64, height: 40 } } }
