import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const meta = {
  title: 'Atoms/Stack',
  component: Stack,
  args: {
    gap: 3,
    children: (
      <>
        <Text variant="heading">Weekly review</Text>
        <Text>Read the open notes and close what is done.</Text>
        <Text variant="caption">Edited yesterday</Text>
      </>
    ),
  },
  argTypes: { children: { control: false }, as: { control: false } },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
