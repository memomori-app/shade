import type { Meta, StoryObj } from '@storybook/react-vite'
import { mediaFailures } from '@memomori-app/shade/file/test-fixtures/media-failures'
import { AudioPreview } from '@memomori-app/shade/file/components/organisms/audio-preview'
import {
  brokenVideoUrl,
  soundOnlyUrl,
} from '@memomori-app/shade/file/test-fixtures/video'

const meta = {
  title: 'Organisms/AudioPreview',
  component: AudioPreview,
  args: { failures: mediaFailures, url: soundOnlyUrl() },
} satisfies Meta<typeof AudioPreview>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Unplayable: Story = { args: { url: brokenVideoUrl() } }

export const Embedded: Story = { args: { embedded: true } }
