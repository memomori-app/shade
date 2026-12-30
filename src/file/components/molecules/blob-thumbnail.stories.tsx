import type { Meta, StoryObj } from '@storybook/react-vite'
import { BlobThumbnail } from '@memomori-app/shade/file/components/molecules/blob-thumbnail'

const meta = {
  title: 'Molecules/BlobThumbnail',
  component: BlobThumbnail,
  decorators: [
    (Story) => (
      <div className="size-40">
        <Story />
      </div>
    ),
  ],
  args: {
    thumbnailUrl: 'https://example.test/photo.png',
    blurhash: null,
    fallbackExtension: '.png',
    alt: 'photo.png',
  },
} satisfies Meta<typeof BlobThumbnail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const BlurhashOnly: Story = {
  args: { thumbnailUrl: null, blurhash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' },
}

export const Fallback: Story = {
  args: { thumbnailUrl: null, blurhash: null, fallbackExtension: '.pdf' },
}

export const FailedImage: Story = {
  args: {
    thumbnailUrl: 'https://example.test/does-not-exist.png',
    blurhash: null,
    fallbackExtension: '.pdf',
  },
}

export const BlurhashAndFailedImage: Story = {
  args: {
    thumbnailUrl: 'https://example.test/does-not-exist.png',
    blurhash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj',
    fallbackExtension: '.pdf',
  },
}
