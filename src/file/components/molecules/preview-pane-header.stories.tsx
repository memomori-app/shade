import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SquareArrowOutUpRight } from 'lucide-react'
import { PreviewPaneHeader } from '@memomori-app/shade/file/components/molecules/preview-pane-header'

const meta = {
  title: 'Molecules/PreviewPaneHeader',
  component: PreviewPaneHeader,
  args: { fileName: 'notes.md', onClose: fn() },
} satisfies Meta<typeof PreviewPaneHeader>

export default meta
type Story = StoryObj<typeof meta>

const view = {
  label: 'View',
  icon: <SquareArrowOutUpRight size={14} />,
  href: '#plan',
  onClick: fn(),
}

export const Default: Story = {}

export const WithViewLink: Story = { args: { links: [view] } }
export const LongName: Story = {
  args: {
    fileName: 'quarterly-planning-and-reviews-final-revision-2026-07-25.md',
    links: [view],
  },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
