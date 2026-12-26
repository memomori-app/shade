import type { Meta, StoryObj } from '@storybook/react-vite'
import { SquareArrowOutUpRight } from 'lucide-react'
import { PreviewHeader } from '@memomori-app/shade/file/components/molecules/preview-header'

const meta = {
  title: 'Molecules/PreviewHeader',
  component: PreviewHeader,
  args: { fileName: 'notes.md', onClose: () => {} },
} satisfies Meta<typeof PreviewHeader>

export default meta
type Story = StoryObj<typeof meta>

const view = {
  label: 'View',
  icon: <SquareArrowOutUpRight size={14} />,
  href: '/files/notes/plan.md',
}

export const Default: Story = {}

export const WithViewLink: Story = { args: { links: [view] } }
export const WithTrashViewLink: Story = {
  args: { links: [{ ...view, href: '/trash/notes/plan.md' }] },
}
