import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { PopoverStage } from '@memomori-app/shade/core/test-fixtures/popover-stage'

const meta = {
  title: 'Atoms/Popover',
  component: Popover,
  args: {
    position: { x: 16, y: 56 },
    label: 'Example',
    onClose: fn(),
    children: <p className="p-4 text-sm">Press Escape or click outside.</p>,
  },
  argTypes: { children: { control: false } },
  render: (args) => (
    <PopoverStage label="Open popover">
      {(close) => (
        <Popover
          {...args}
          onClose={() => {
            args.onClose()
            close()
          }}
        />
      )}
    </PopoverStage>
  ),
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const PastTheCorner: Story = {
  args: {
    position: { x: 100_000, y: 100_000 },
    children: <p className="p-4 text-sm">Kept inside the window.</p>,
  },
}
