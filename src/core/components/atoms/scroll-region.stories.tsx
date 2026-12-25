import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { ScrollRegion } from '@memomori-app/shade/core/components/atoms/scroll-region'

const meta = {
  title: 'Atoms/ScrollRegion',
  component: ScrollRegion,
  args: {
    children: Array.from({ length: 40 }, (_, index) => (
      <Text key={index}>Line {index + 1}</Text>
    )),
  },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="flex h-96 flex-col border border-dashed border-line">
        <Text variant="heading">Stays in place</Text>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrollRegion>

export default meta
type Story = StoryObj<typeof meta>

export const Overflowing: Story = {}
export const Short: Story = { args: { children: <Text>One line</Text> } }
