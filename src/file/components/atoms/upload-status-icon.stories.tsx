import type { Meta, StoryObj } from '@storybook/react-vite'
import { UploadStatusIcon } from '@memomori-app/shade/file/components/atoms/upload-status-icon'

const meta = {
  title: 'Atoms/UploadStatusIcon',
  component: UploadStatusIcon,
  args: { status: 'uploading' },
} satisfies Meta<typeof UploadStatusIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Completed: Story = { args: { status: 'completed' } }
export const Failed: Story = { args: { status: 'failed' } }
