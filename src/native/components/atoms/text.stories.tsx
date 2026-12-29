import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

const meta = {
  title: 'Atoms/Text',
  component: Text,
  args: { children: 'Water the ferns on Monday' },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <Stack gap={2}>
      <Text variant="title">Title</Text>
      <Text variant="heading">Heading</Text>
      <Text variant="label">Label</Text>
      <Text>Body</Text>
      <Text variant="description">Description</Text>
      <Text variant="caption">Caption</Text>
      <Text variant="overline">Overline</Text>
      <Text variant="error">Error</Text>
    </Stack>
  ),
}

export const Truncated: Story = {
  args: {
    truncate: true,
    children: 'A long line that ends in an ellipsis. '.repeat(20),
  },
}
