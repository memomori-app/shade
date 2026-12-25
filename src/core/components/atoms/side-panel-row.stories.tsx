import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  SidePanelMore,
  SidePanelRow,
} from '@memomori-app/shade/core/components/atoms/side-panel-row'

const meta = {
  title: 'Atoms/SidePanelRow',
  component: SidePanelRow,
  args: { children: 'Introduction', onClick: fn() },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidePanelRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Current: Story = { args: { 'aria-current': 'page' } }
export const Dense: Story = { args: { dense: true } }
export const AsLink: Story = { args: { href: '#introduction' } }
export const LongText: Story = {
  args: {
    children: (
      <span className="block truncate">
        quarterly-planning-and-reviews-final-revision-2026-07-25.md
      </span>
    ),
  },
}
export const WithMore: Story = {
  render: (args) => (
    <>
      <SidePanelRow {...args}>Introduction</SidePanelRow>
      <SidePanelRow {...args}>Architecture</SidePanelRow>
      <SidePanelMore>Load more</SidePanelMore>
    </>
  ),
}
