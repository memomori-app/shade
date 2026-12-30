import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { UploadProgress } from '@memomori-app/shade/native/components/organisms/upload-progress'
import {
  completedUploads,
  failedUploads,
  haltedUploads,
  manyUploads,
  singleUpload,
  summarize,
  uploads,
} from '@memomori-app/shade/file/test-fixtures/upload'

const meta = {
  title: 'Organisms/UploadProgress',
  component: UploadProgress,
  args: {
    entries: uploads,
    summary: summarize(uploads),
    onClose: fn(),
    onCancel: fn(),
    onRemove: fn(),
    onRetryFailed: fn(),
  },
} satisfies Meta<typeof UploadProgress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Completed: Story = {
  args: { entries: completedUploads, summary: summarize(completedUploads) },
}

export const WithFailures: Story = {
  args: { entries: failedUploads, summary: summarize(failedUploads) },
}

export const Halted: Story = {
  args: {
    entries: haltedUploads,
    summary: {
      ...summarize(haltedUploads),
      halted: 'Storage is full. Delete some files to make room.',
    },
  },
}

export const Single: Story = {
  args: { entries: singleUpload, summary: summarize(singleUpload) },
}

export const Thousands: Story = {
  args: { entries: manyUploads, summary: summarize(manyUploads) },
}
