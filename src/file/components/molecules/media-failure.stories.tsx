import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MediaFailure } from '@memomori-app/shade/file/components/molecules/media-failure'
import { mediaFailures } from '@memomori-app/shade/file/test-fixtures/media-failures'

const meta = {
  title: 'Molecules/MediaFailure',
  component: MediaFailure,
  args: mediaFailures.unplayable,
} satisfies Meta<typeof MediaFailure>

export default meta
type Story = StoryObj<typeof meta>

export const Unplayable: Story = {}

export const NoPicture: Story = {
  args: {
    title: mediaFailures['no-picture'].title,
    description: mediaFailures['no-picture'].description,
    action: { label: 'Play sound only', onClick: fn() },
  },
}

export const Unavailable: Story = {
  args: { ...mediaFailures.unavailable, description: undefined, onRetry: fn() },
}
