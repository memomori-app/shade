import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/Flex',
  component: Flex,
  args: {
    gap: 2,
    align: 'center',
    children: (
      <>
        <Button size="sm">Save</Button>
        <Button size="sm" variant="outline">
          Cancel
        </Button>
        <Text variant="description">Saved a minute ago</Text>
      </>
    ),
  },
  argTypes: { children: { control: false }, as: { control: false } },
} satisfies Meta<typeof Flex>

export default meta
type Story = StoryObj<typeof meta>

export const Row: Story = {}
export const OppositeEnds: Story = {
  args: {
    justify: 'between',
    gap: 4,
    children: (
      <>
        <Text variant="overline">Sessions</Text>
        <Button size="sm" variant="outline">
          Sign out all
        </Button>
      </>
    ),
  },
}
export const Wrapping: Story = {
  args: {
    wrap: true,
    children: Array.from({ length: 40 }, (_, index) => (
      <Text key={index} variant="caption">
        tag-{index + 1}
      </Text>
    )),
  },
}
