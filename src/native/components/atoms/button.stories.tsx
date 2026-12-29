import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Plus from 'lucide-react-native/icons/plus'
import Trash from 'lucide-react-native/icons/trash-2'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Save', onPress: fn() },
  argTypes: { Icon: { control: false } },
  decorators: [
    (Story) => (
      <Flex align="center" gap={3} wrap>
        <Story />
      </Flex>
    ),
  ],
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <>
      <Button {...args}>Save</Button>
      <Button {...args} variant="outline">
        Duplicate
      </Button>
      <Button {...args} variant="ghost">
        Cancel
      </Button>
      <Button {...args} variant="destructive">
        Delete
      </Button>
    </>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <>
      <Button {...args} size="touch">
        Touch
      </Button>
      <Button {...args}>Default</Button>
      <Button {...args} size="sm">
        Small
      </Button>
    </>
  ),
}

export const WithIcon: Story = {
  render: (args) => (
    <>
      <Button {...args} Icon={Plus}>
        New note
      </Button>
      <Button {...args} variant="outline" tone="danger" Icon={Trash}>
        Empty trash
      </Button>
    </>
  ),
}

export const Pill: Story = {
  args: { pill: true, variant: 'outline', size: 'sm', children: 'Recents' },
}

export const Active: Story = { args: { active: true }, render: Variants.render }

export const Disabled: Story = {
  args: { disabled: true },
  render: Variants.render,
}

export const Pending: Story = {
  args: { pending: true },
  render: Variants.render,
}
