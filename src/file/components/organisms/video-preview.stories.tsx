import type { Meta, StoryObj } from '@storybook/react-vite'
import VideoPreview from '@memomori-app/shade/file/components/organisms/video-preview'
import {
  brokenVideoUrl,
  soundOnlyUrl,
  videoClipUrl,
} from '@memomori-app/shade/file/test-fixtures/video'

const meta = {
  title: 'Organisms/VideoPreview',
  component: VideoPreview,
  args: { url: videoClipUrl() },
} satisfies Meta<typeof VideoPreview>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Unplayable: Story = { args: { url: brokenVideoUrl() } }

export const NoPicture: Story = { args: { url: soundOnlyUrl() } }

export const LinkStopsWorking: Story = {
  args: { url: brokenVideoUrl(), refreshUrl: async () => undefined },
}
