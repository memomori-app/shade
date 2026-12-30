import type { Meta, StoryObj } from '@storybook/react-vite'
import { CellInput } from '@memomori-app/shade/file/components/molecules/cell-input'

const meta = {
  title: 'Molecules/CellInput',
  component: CellInput,
  decorators: [
    (Story) => (
      <div className="relative m-4 h-7 w-32 text-sm">
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-label': 'Hut, row 1',
    value: 'Taishikan',
    onType: () => {},
    open: true,
    alignRight: false,
    inputRef: () => {},
  },
} satisfies Meta<typeof CellInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Number: Story = { args: { value: '3100', alignRight: true } }

export const LongText: Story = {
  args: {
    value: 'Hot curry at 17:00, tea is free until late.\nBusy in August.',
  },
}
