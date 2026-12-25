import type { Meta, StoryObj } from '@storybook/react-vite'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'

const meta = {
  title: 'Atoms/SidePanelSection',
  component: SidePanelSection,
  args: {
    title: 'On this page',
    children: (
      <>
        <SidePanelRow aria-current="location">Watering</SidePanelRow>
        <SidePanelRow>Soil</SidePanelRow>
        <SidePanelRow>Light</SidePanelRow>
      </>
    ),
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof SidePanelSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Counted: Story = { args: { count: '3' } }
