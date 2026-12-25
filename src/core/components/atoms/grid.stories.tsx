import type { Meta, StoryObj } from '@storybook/react-vite'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const meta = {
  title: 'Atoms/Grid',
  component: Grid,
  args: {
    gap: 4,
    columns: 3,
    children: Array.from({ length: 12 }, (_, index) => (
      <Text key={index}>Plant {index + 1}</Text>
    )),
  },
  argTypes: { children: { control: false }, as: { control: false } },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const EqualColumns: Story = {}
export const AsManyAsFit: Story = {
  args: { columns: { min: 40 } },
}
export const Sidebar: Story = {
  args: {
    columns: { base: 1, lg: [56, 'fill'] },
    children: (
      <>
        <Text variant="overline">Plants</Text>
        <Text>Choose a plant to see when you last watered it.</Text>
      </>
    ),
  },
}
