import type { Meta, StoryObj } from '@storybook/react-vite'
import { DropOverlay } from '@memomori-app/shade/file/components/atoms/drop-overlay'

const meta = {
  title: 'Atoms/DropOverlay',
  component: DropOverlay,
  args: { label: 'Drop files to upload' },
} satisfies Meta<typeof DropOverlay>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Reading: Story = { args: { reading: true } }
