import type { Meta, StoryObj } from '@storybook/react-vite'
import { SelectCheckboxOverlay } from '@memomori-app/shade/file/components/atoms/select-checkbox-overlay'

const meta = {
  title: 'Atoms/SelectCheckboxOverlay',
  component: SelectCheckboxOverlay,
  args: {
    label: 'Select notes.md',
    selected: false,
    selecting: true,
    onToggle: () => {},
    onShiftToggle: () => {},
  },
  decorators: [
    (Story) => (
      <div className="ml-8 w-64">
        <div className="group/row relative flex items-center rounded px-2 py-2 text-sm hover:bg-surface-hover">
          <Story />
          roadmap.md
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof SelectCheckboxOverlay>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Selected: Story = { args: { selected: true } }
export const Idle: Story = {
  args: { selecting: false, className: 'group-hover/row:opacity-100' },
}
