import type { Meta, StoryObj } from '@storybook/react-vite'
import { MediaFailure } from '@memomori-app/shade/file/components/molecules/media-failure'

const meta = {
  title: 'Molecules/MediaFailure',
  component: MediaFailure,
  args: { kind: 'video', reason: 'unplayable', onRetry: () => {} },
} satisfies Meta<typeof MediaFailure>

export default meta
type Story = StoryObj<typeof meta>

export const Unplayable: Story = {}

export const NoPicture: Story = {
  args: { reason: 'no-picture', onPlaySoundOnly: () => {} },
}

export const Unavailable: Story = {
  args: { kind: 'audio', reason: 'unavailable' },
}
