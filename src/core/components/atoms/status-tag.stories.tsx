import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatusTag } from '@memomori-app/shade/core/components/atoms/status-tag'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/StatusTag',
  component: StatusTag,
  args: { children: 'Draft' },
} satisfies Meta<typeof StatusTag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Tones: Story = {
  render: () => (
    <Flex gap={2}>
      <StatusTag>Draft</StatusTag>
      <StatusTag tone="success">Ready</StatusTag>
      <StatusTag tone="danger">Failed</StatusTag>
    </Flex>
  ),
}
