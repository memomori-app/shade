import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileSkeleton } from '@memomori-app/shade/file/components/molecules/file-skeleton'

const meta = {
  title: 'Molecules/FileSkeleton',
  component: FileSkeleton,
  args: { kind: 'markdown' },
  decorators: [
    (Story) => (
      <div className="flex h-[480px] flex-col overflow-hidden border border-line">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Markdown: Story = {}
export const Code: Story = { args: { kind: 'code' } }
export const Drawing: Story = { args: { kind: 'drawing' } }
export const Table: Story = { args: { kind: 'table', maxWidth: '600px' } }
export const Map: Story = { args: { kind: 'map' } }
export const Image: Story = {
  args: { kind: 'image', size: { width: 1200, height: 1800 } },
}
export const Video: Story = { args: { kind: 'video' } }
export const Audio: Story = { args: { kind: 'audio' } }
export const Pdf: Story = { args: { kind: 'pdf' } }
export const Ebook: Story = { args: { kind: 'ebook', maxWidth: '600px' } }
