import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { TextLink } from '@memomori-app/shade/core/components/atoms/text-link'

const meta = {
  title: 'Atoms/TextLink',
  component: TextLink,
  args: { children: 'Read the guide', href: '#guide' },
} satisfies Meta<typeof TextLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const NewTab: Story = { args: { newTab: true } }
export const AsButton: Story = {
  args: { href: undefined, onClick: fn(), children: 'Show all 24' },
}
export const InASentence: Story = {
  args: { inline: true, children: 'watering guide' },
  render: (args) => (
    <Text variant="description">
      The <TextLink {...args} /> says when the fern needs a drink.
    </Text>
  ),
}
