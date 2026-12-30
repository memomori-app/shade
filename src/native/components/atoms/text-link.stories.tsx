import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextLink } from '@memomori-app/shade/native/components/atoms/text-link'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/TextLink',
  component: TextLink,
  args: { children: 'Read the guide' },
} satisfies Meta<typeof TextLink>

export default meta
type Story = StoryObj<typeof meta>

export const Link: Story = { args: { href: 'https://example.com' } }
export const Action: Story = { args: { onPress: fn() } }
