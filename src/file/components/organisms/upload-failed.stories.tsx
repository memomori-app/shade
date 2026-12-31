import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { UploadFailed } from '@memomori-app/shade/file/components/organisms/upload-failed'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

const MB = 1_000_000

function failed(
  id: number,
  fileName: string,
  size: number,
  error: string | null = null,
): UploadEntry {
  return { id, fileName, size, loaded: 0, status: 'failed', error }
}

const meta = {
  title: 'Organisms/UploadFailed',
  component: UploadFailed,
  args: {
    title: '2 of 6 files didn’t upload',
    description: 'The connection dropped.',
    entries: [
      failed(1, 'photos/beach.png', 3 * MB),
      failed(2, 'photos/sunset.png', 4 * MB),
    ],
    actions: <Button size="sm">Retry 2 files</Button>,
    onClose: fn(),
  },
} satisfies Meta<typeof UploadFailed>

export default meta
type Story = StoryObj<typeof meta>

export const SameReason: Story = {}

export const DifferentReasons: Story = {
  args: {
    description: undefined,
    entries: [
      failed(1, 'photos/beach.png', 3 * MB, 'The connection dropped.'),
      failed(2, 'trip.mov', 1200 * MB, 'The limit is 500 MB.'),
    ],
    actions: <Button size="sm">Retry</Button>,
  },
}

export const StorageFull: Story = {
  args: {
    title: 'Storage is full',
    description: '6 files didn’t upload. They need 13.3 MB.',
    entries: undefined,
    actions: (
      <>
        <Button variant="outline" size="sm">
          Retry
        </Button>
        <Button size="sm">Get more storage</Button>
      </>
    ),
  },
}

export const Thousands: Story = {
  args: {
    title: '2,000 of 3,000 files didn’t upload',
    entries: Array.from({ length: 2000 }, (_, id) =>
      failed(id, `archive/file-${id}.jpg`, MB),
    ),
  },
}
