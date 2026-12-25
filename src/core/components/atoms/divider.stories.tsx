import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Divider } from '@memomori-app/shade/core/components/atoms/divider'

const meta = {
  title: 'Atoms/Divider',
  component: Divider,
} satisfies Meta<typeof Divider>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <>
      <Text>Rename</Text>
      <Divider />
      <Text>Delete</Text>
    </>
  ),
}
export const Vertical: Story = {
  render: () => (
    <Flex align="center" gap={1}>
      <Button variant="ghost" size="sm">
        Edit
      </Button>
      <Divider orientation="vertical" />
      <Button variant="ghost" size="sm">
        Share
      </Button>
    </Flex>
  ),
}
