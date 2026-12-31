import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { PreviewPaneToggle } from '@memomori-app/shade/file/components/molecules/preview-pane-toggle'

const meta = {
  title: 'Molecules/PreviewPaneToggle',
  component: PreviewPaneToggle,
  args: { enabled: true, onChange: fn() },
  globals: { viewport: { value: 'laptop', isRotated: false } },
} satisfies Meta<typeof PreviewPaneToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Enabled: Story = {}

export const Disabled: Story = { args: { enabled: false } }
