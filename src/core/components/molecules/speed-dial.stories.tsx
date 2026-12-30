import type { Meta, StoryObj } from '@storybook/react-vite'
import { Component, NotepadText, Plus } from 'lucide-react'
import { fn } from 'storybook/test'
import { SpeedDial } from '@memomori-app/shade/core/components/molecules/speed-dial'

const meta = {
  title: 'Molecules/SpeedDial',
  component: SpeedDial,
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
} satisfies Meta<typeof SpeedDial>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = { args: { open: true } }

export const Pending: Story = { args: { pending: true } }
