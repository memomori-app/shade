import type { Meta, StoryObj } from '@storybook/react-vite'
import { Divider } from '@memomori-app/shade/native/components/atoms/divider'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { StatusTag } from '@memomori-app/shade/native/components/atoms/status-tag'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

const meta = {
  title: 'Atoms/Flex',
  component: Flex,
  args: { gap: 3, align: 'center' },
  render: (args) => (
    <Flex {...args}>
      <Text>Ferns</Text>
      <StatusTag>Draft</StatusTag>
      <Text>Mosses</Text>
    </Flex>
  ),
} satisfies Meta<typeof Flex>

export default meta
type Story = StoryObj<typeof meta>

export const Row: Story = {}
export const Between: Story = { args: { justify: 'between' } }

export const StackWithDivider: Story = {
  render: () => (
    <Stack gap={2}>
      <Text>Ferns</Text>
      <Divider />
      <Text>Mosses</Text>
    </Stack>
  ),
}
