import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { UploadProgressFab } from '@memomori-app/shade/file/components/molecules/upload-progress-fab'

const meta = {
  title: 'Molecules/UploadProgressFab',
  component: UploadProgressFab,
  args: {
    finished: 2,
    total: 5,
    ratio: 0.4,
    status: 'in-progress',
    onExpand: fn(),
  },
} satisfies Meta<typeof UploadProgressFab>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const JustStarted: Story = { args: { finished: 0, total: 12, ratio: 0 } }

export const Failure: Story = {
  args: { finished: 3, total: 4, ratio: 0.75, status: 'failure' },
}
