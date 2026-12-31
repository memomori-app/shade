import type { Meta, StoryObj } from '@storybook/react-vite'
import { Plus } from 'lucide-react'
import {
  FloatingAnchor,
  FloatingButton,
} from '@memomori-app/shade/core/components/molecules/floating-button'

const meta = {
  title: 'Molecules/FloatingButton',
  component: FloatingAnchor,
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
      <FloatingButton label="Add">
        <Plus />
      </FloatingButton>
    ),
  },
} satisfies Meta<typeof FloatingAnchor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Pinned: Story = { args: { pinned: true } }
export const Link: Story = {
  args: {
    children: (
      <FloatingButton label="Add" href="#add">
        <Plus />
      </FloatingButton>
    ),
  },
}
export const Pending: Story = {
  args: {
    children: (
      <FloatingButton label="Add" pending>
        <Plus />
      </FloatingButton>
    ),
  },
}
