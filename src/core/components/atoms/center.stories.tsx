import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { Center } from '@memomori-app/shade/core/components/atoms/center'

const meta = {
  title: 'Atoms/Center',
  component: Center,
  args: { children: <Spinner size={24} /> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Center>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Fill: Story = {
  args: { fill: true },
  decorators: [
    (Story) => (
      <div className="flex h-96 border border-dashed border-line">
        <Story />
      </div>
    ),
  ],
}
