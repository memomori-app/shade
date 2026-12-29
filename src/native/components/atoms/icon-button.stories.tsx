import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Search from 'lucide-react-native/icons/search'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'

const meta = {
  title: 'Atoms/IconButton',
  component: IconButton,
  args: { label: 'Search', Icon: Search, onPress: fn() },
  argTypes: { Icon: { control: false } },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <Flex align="center" gap={3}>
      <IconButton {...args} />
      <IconButton {...args} size="sm" />
      <IconButton {...args} size="toolbar" />
      <IconButton {...args} variant="outline" pill />
    </Flex>
  ),
}
