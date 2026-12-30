import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ListDetail } from '@memomori-app/shade/core/components/molecules/list-detail'

const meta = {
  title: 'Molecules/ListDetail',
  component: ListDetail,
  args: {
    list: <p className="p-4">List</p>,
    detail: <p className="p-4">Detail</p>,
    onBack: fn(),
  },
  globals: { viewport: { value: 'laptop', isRotated: false } },
  decorators: [
    (Story) => (
      <div className="flex h-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ListDetail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const ListAlone: Story = { args: { detail: undefined } }
export const ListHidden: Story = { args: { listHidden: true } }
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
