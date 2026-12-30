import type { Meta, StoryObj } from '@storybook/react-vite'
import { Plus } from 'lucide-react'
import {
  FabAnchor,
  FabButton,
} from '@memomori-app/shade/core/components/molecules/fab'

const meta = {
  title: 'Molecules/Fab',
  component: FabAnchor,
  decorators: [
    (Story) => (
      <div className="h-96 overflow-y-auto">
        <div className="h-[60rem] bg-surface-subtle" />
        <Story />
      </div>
    ),
  ],
  args: {
    children: (
      <FabButton label="Add">
        <Plus />
      </FabButton>
    ),
  },
} satisfies Meta<typeof FabAnchor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Pinned: Story = { args: { pinned: true } }
export const Link: Story = {
  args: {
    children: (
      <FabButton label="Add" href="#add">
        <Plus />
      </FabButton>
    ),
  },
}
export const Pending: Story = {
  args: {
    children: (
      <FabButton label="Add" pending>
        <Plus />
      </FabButton>
    ),
  },
}
