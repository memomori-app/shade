import type { Meta, StoryObj } from '@storybook/react-vite'
import { DropLabel } from '@memomori-app/shade/file/components/atoms/drop-label'

const meta = {
  title: 'Atoms/DropLabel',
  component: DropLabel,
  args: { children: 'Upload to house' },
} satisfies Meta<typeof DropLabel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Locked: Story = {
  args: { icon: 'locked', children: 'Unlock the note to add files' },
}

export const Reading: Story = {
  args: { icon: 'busy', children: 'Reading files…' },
}
