import type { Meta, StoryObj } from '@storybook/react-vite'
import { LineChangeCount } from '@memomori-app/shade/core/components/atoms/line-change-count'

const meta = {
  title: 'Atoms/LineChangeCount',
  component: LineChangeCount,
  args: { changes: { added: 12, removed: 3 } },
} satisfies Meta<typeof LineChangeCount>

export default meta
type Story = StoryObj<typeof meta>

export const Both: Story = {}

export const OnlyAdded: Story = { args: { changes: { added: 40, removed: 0 } } }

export const OnlyRemoved: Story = {
  args: { changes: { added: 0, removed: 7 } },
}
