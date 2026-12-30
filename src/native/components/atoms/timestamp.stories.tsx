import type { Meta, StoryObj } from '@storybook/react-vite'
import { Timestamp } from '@memomori-app/shade/native/components/atoms/timestamp'

const meta = {
  title: 'Atoms/Timestamp',
  component: Timestamp,
  args: { at: '2024-05-01T09:00:00Z' },
} satisfies Meta<typeof Timestamp>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Empty: Story = { args: { at: null } }
