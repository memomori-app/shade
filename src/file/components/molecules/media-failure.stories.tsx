import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MediaFailure } from '@memomori-app/shade/file/components/molecules/media-failure'

const meta = {
  title: 'Molecules/MediaFailure',
  component: MediaFailure,
  args: { kind: 'video', reason: 'unplayable', onRetry: fn() },
} satisfies Meta<typeof MediaFailure>

export default meta
type Story = StoryObj<typeof meta>

export const Unplayable: Story = {}

export const NoPicture: Story = {
  args: { reason: 'no-picture', onPlaySoundOnly: fn() },
}

export const Unavailable: Story = {
  args: { kind: 'audio', reason: 'unavailable' },
}
