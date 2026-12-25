import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'

const meta = {
  title: 'Molecules/CopyButton',
  component: CopyButton,
  args: { text: 'https://example.com/garden', label: 'Copy link' },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { args: { size: 'sm' } }
export const Muted: Story = { args: { size: 'sm', tone: 'muted' } }
