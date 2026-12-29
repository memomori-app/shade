import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { LinksSection } from '@memomori-app/shade/markdown/components/molecules/links-section'

const meta = {
  title: 'Molecules/LinksSection',
  component: LinksSection,
  args: {
    title: 'Internal links',
    links: [
      { id: '1', label: 'Watering plan' },
      { id: '2', label: 'Plants > Fern' },
      { id: '3', label: 'notes', problem: 'ambiguous' },
      { id: '4', label: 'Greenhouse', problem: 'broken' },
    ],
    onNavigate: fn(),
  },
} satisfies Meta<typeof LinksSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongNames: Story = {
  args: {
    links: [
      {
        id: '1',
        label: 'a very long note name that will not fit in the rail at all',
      },
    ],
  },
}
