import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileText, TriangleAlert } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

const meta = {
  title: 'Atoms/Message',
  component: Message,
  args: { title: 'No files yet.' },
  argTypes: { icon: { control: false }, action: { control: false } },
} satisfies Meta<typeof Message>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const Empty: Story = {
  args: {
    icon: <FileText size={48} />,
    description: 'Create a note or directory to get started.',
    action: (
      <Button variant="outline" size="sm">
        New note
      </Button>
    ),
  },
}

export const Failed: Story = {
  args: {
    icon: <TriangleAlert size={48} />,
    title: 'Couldn’t load this directory.',
    description: 'Check your connection and try again.',
    onRetry: fn(),
  },
}

export const Fill: Story = {
  args: { ...Failed.args, fill: true },
  decorators: [
    (Story) => (
      <div className="flex h-96 border border-dashed border-line">
        <Story />
      </div>
    ),
  ],
}

export const LongText: Story = {
  args: {
    title:
      'quarterly-planning-and-reviews-final-revision-2026-07-25.md could not be opened',
    description:
      'The file is larger than this device can show at once. Download it to read it in another app.',
  },
}
