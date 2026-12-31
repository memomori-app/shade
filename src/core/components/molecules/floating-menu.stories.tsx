import type { Meta, StoryObj } from '@storybook/react-vite'
import { Component, NotepadText, Plus } from 'lucide-react'
import { fn } from 'storybook/test'
import { FloatingMenu } from '@memomori-app/shade/core/components/molecules/floating-menu'

const meta = {
  title: 'Molecules/FloatingMenu',
  component: FloatingMenu,
  decorators: [
    (Story) => (
      <div className="h-screen flex flex-col justify-end">
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Create',
    icon: <Plus />,
    actions: [
      { label: 'Write', icon: NotepadText, onClick: fn() },
      { label: 'Draw', icon: Component, onClick: fn() },
    ],
    open: false,
    onOpenChange: fn(),
  },
} satisfies Meta<typeof FloatingMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = { args: { open: true } }

export const Pending: Story = { args: { pending: true } }
