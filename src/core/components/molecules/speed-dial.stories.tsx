import type { Meta, StoryObj } from '@storybook/react-vite'
import { Component, NotepadText, Plus } from 'lucide-react'
import {
  FabAction,
  SpeedDial,
} from '@memomori-app/shade/core/components/molecules/speed-dial'

const actions = (
  <>
    <FabAction
      label="Write"
      icon={NotepadText}
      onClick={() => {}}
      disabled={false}
    />
    <FabAction
      label="Draw"
      icon={Component}
      onClick={() => {}}
      disabled={false}
    />
  </>
)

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
    open: false,
    pending: false,
    close: () => {},
    toggle: () => {},
    children: null,
  },
} satisfies Meta<typeof SpeedDial>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = { args: { open: true, children: actions } }

export const Pending: Story = { args: { pending: true } }
