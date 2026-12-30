import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { UploadProgress } from '@memomori-app/shade/native/components/organisms/upload-progress'
import type { UploadSummary } from '@memomori-app/shade/file/state/domain/upload'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

const MB = 1_000_000

function entry(
  id: number,
  fileName: string,
  status: UploadEntry['status'],
  size = 12 * 1024,
  loaded = status === 'completed' ? size : 0,
  error: string | null = null,
): UploadEntry {
  return { id, fileName, size, loaded, status, error }
}

function summarize(entries: UploadEntry[]): UploadSummary {
  const failed = entries.filter((e) => e.status === 'failed').length
  const uploading = entries.filter((e) => e.status === 'uploading').length
  return {
    total: entries.length,
    finished: entries.length - uploading,
    failed,
    bytesTotal: entries.reduce((sum, e) => sum + e.size, 0),
    bytesLoaded: entries.reduce((sum, e) => sum + e.loaded, 0),
    allDone: uploading === 0,
    startedAt: Date.now() - 12_000,
    halted: null,
  }
}

const entries: UploadEntry[] = [
  entry(1, 'photos/beach.png', 'completed', 3 * MB),
  entry(2, 'photos/sunset.png', 'uploading', 40 * MB, 15 * MB),
  entry(3, 'notes.md', 'uploading'),
]

const meta = {
  title: 'Organisms/UploadProgress',
  component: UploadProgress,
  args: {
    entries,
    summary: summarize(entries),
    onClose: fn(),
    onCancel: fn(),
    onRemove: fn(),
    onRetryFailed: fn(),
  },
} satisfies Meta<typeof UploadProgress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const completed = entries.map((e) => ({
  ...e,
  status: 'completed' as const,
  loaded: e.size,
}))

export const Completed: Story = {
  args: { entries: completed, summary: summarize(completed) },
}

const withFailures: UploadEntry[] = [
  entry(1, 'photos/beach.png', 'completed'),
  entry(2, 'photos/sunset.png', 'failed', 12 * 1024, 0, 'File is too large.'),
  entry(3, 'notes.md', 'failed', 12 * 1024, 0, 'Network error during upload'),
]

export const WithFailures: Story = {
  args: { entries: withFailures, summary: summarize(withFailures) },
}

const halted = withFailures.map((e) =>
  e.status === 'failed'
    ? {
        ...e,
        error: 'Storage is full. Delete some files to make room.',
      }
    : e,
)

export const Halted: Story = {
  args: {
    entries: halted,
    summary: {
      ...summarize(halted),
      halted: 'Storage is full. Delete some files to make room.',
    },
  },
}

const single = [entry(1, 'report.pdf', 'uploading', 8 * MB, 2 * MB)]

export const Single: Story = {
  args: { entries: single, summary: summarize(single) },
}

const thousands = Array.from({ length: 2000 }, (_, index) =>
  entry(
    index,
    `archive/${Math.floor(index / 50)}/file-${index}.jpg`,
    index < 900 ? 'completed' : 'uploading',
    200 * 1024,
  ),
)

export const Thousands: Story = {
  args: { entries: thousands, summary: summarize(thousands) },
}
