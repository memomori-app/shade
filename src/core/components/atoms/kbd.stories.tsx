import type { Meta, StoryObj } from '@storybook/react-vite'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/Kbd',
  component: Kbd,
  args: { children: 'K' },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Keys: Story = {
  render: () => (
    <Flex align="center" gap={1}>
      {['⌘', 'Shift', 'K', '↵', 'Backspace'].map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </Flex>
  ),
}
