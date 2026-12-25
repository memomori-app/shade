import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Pencil } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/IconButton',
  component: IconButton,
  args: { label: 'Rename', children: <Pencil />, onClick: fn() },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Sizes: Story = {
  render: (args) => (
    <Flex align="center" gap={3}>
      <IconButton {...args} />
      <IconButton {...args} size="md" />
      <IconButton {...args} size="sm" />
      <IconButton {...args} size="toolbar" />
    </Flex>
  ),
}
export const Muted: Story = { args: { tone: 'muted' } }
export const Outline: Story = { args: { variant: 'outline', size: 'md' } }
export const Active: Story = { args: { active: true } }
export const Pending: Story = { args: { pending: true } }
export const Disabled: Story = { args: { disabled: true } }
