import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const meta = {
  title: 'Atoms/Text',
  component: Text,
  args: { children: 'Notes stay yours.' },
  argTypes: { as: { control: false } },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Body: Story = {}
export const Strong: Story = { args: { strong: true } }
export const Numeric: Story = {
  args: { variant: 'title', numeric: true, children: '$111.10' },
}
export const Variants: Story = {
  render: () => (
    <Stack gap={3}>
      <Text variant="title">Title</Text>
      <Text variant="heading">Heading</Text>
      <Text variant="label">Label</Text>
      <Text variant="body">Body</Text>
      <Text variant="description">Description</Text>
      <Text variant="caption">Caption</Text>
      <Text variant="overline">Overline</Text>
      <Text variant="error">Error</Text>
    </Stack>
  ),
}
export const LongText: Story = {
  args: {
    variant: 'description',
    children:
      'quarterly-planning-and-reviews-final-revision-2026-07-25.md moved to a directory you can no longer open. '.repeat(
        6,
      ),
  },
}
