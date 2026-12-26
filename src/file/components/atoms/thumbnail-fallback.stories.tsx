import type { Meta, StoryObj } from '@storybook/react-vite'
import { ThumbnailFallback } from '@memomori-app/shade/file/components/atoms/thumbnail-fallback'

const meta = {
  title: 'Atoms/ThumbnailFallback',
  component: ThumbnailFallback,
  args: { extension: '.pdf' },
  decorators: [
    (Story) => (
      <div className="size-40 bg-surface-hover">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ThumbnailFallback>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Markdown: Story = { args: { extension: '.md' } }
export const Image: Story = { args: { extension: '.png' } }
export const Excalidraw: Story = { args: { extension: '.excalidraw' } }
