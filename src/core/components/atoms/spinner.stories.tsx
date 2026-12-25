import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/Spinner',
  component: Spinner,
  args: { size: 20 },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Muted: Story = {
  decorators: [
    (Story) => (
      <span className="text-faint">
        <Story />
      </span>
    ),
  ],
}
export const Sizes: Story = {
  argTypes: { size: { control: false } },
  render: (args) => (
    <Flex align="center" gap={4}>
      {[12, 16, 20, 24].map((size) => (
        <Spinner key={size} {...args} size={size} />
      ))}
    </Flex>
  ),
}
