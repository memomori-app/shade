import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'ghost', 'destructive'],
    },
    size: { control: 'select', options: ['default', 'sm'] },
    icon: { control: false },
  },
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
      <Button {...args} icon={<Plus />}>
        New note
      </Button>
      <Button {...args} variant="outline" size="sm" icon={<Trash2 />}>
        Empty trash
      </Button>
    </>
  ),
}

export const Tones: Story = {
  render: (args) => (
    <>
      <Button {...args} variant="outline" tone="danger">
        Unpublish
      </Button>
      <Button {...args} variant="ghost" tone="danger">
        Turn off link
      </Button>
      <Button {...args} variant="ghost" tone="muted">
        Skip
      </Button>
    </>
  ),
}

export const Pill: Story = {
  args: { pill: true, variant: 'outline', size: 'sm', children: 'Recents' },
}

export const LabelFromLarge: Story = {
  args: {
    variant: 'outline',
    collapse: true,
    icon: <Trash2 />,
    children: 'Empty trash',
  },
  globals: { viewport: { value: 'laptop', isRotated: false } },
}

export const IconBelowLarge: Story = {
  args: LabelFromLarge.args,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const Disabled: Story = {
  args: { disabled: true },
  render: Variants.render,
}

export const Pending: Story = {
  args: { pending: true },
  render: Variants.render,
}

export const LongLabel: Story = {
  args: { children: 'Move this file to another directory right now' },
}
