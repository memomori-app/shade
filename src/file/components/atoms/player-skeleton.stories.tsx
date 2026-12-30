import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  AudioSkeleton,
  VideoSkeleton,
} from '@memomori-app/shade/file/components/atoms/player-skeleton'

const meta = {
  title: 'Atoms/PlayerSkeleton',
  component: VideoSkeleton,
} satisfies Meta<typeof VideoSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Video: Story = {}

export const Audio: Story = { render: () => <AudioSkeleton /> }

export const EmbeddedAudio: Story = { render: () => <AudioSkeleton embedded /> }
