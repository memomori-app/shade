import type { Meta, StoryObj } from '@storybook/react-vite'
import { SidePanel } from '@memomori-app/shade/core/components/atoms/side-panel'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'

const meta = {
  title: 'Atoms/SidePanel',
  component: SidePanel,
  args: {
    gap: 8,
    children: (
      <>
        <SidePanelSection title="On this page">
          <SidePanelRow aria-current="location">Overview</SidePanelRow>
          <SidePanelRow>Architecture</SidePanelRow>
          <SidePanelRow>Open questions</SidePanelRow>
        </SidePanelSection>
        <SidePanelSection title="Also here" count="12">
          {Array.from({ length: 12 }, (_, i) => (
            <SidePanelRow key={i}>Week {i + 1}</SidePanelRow>
          ))}
        </SidePanelSection>
      </>
    ),
  },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="flex h-96 w-72 border-r border-line">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidePanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
