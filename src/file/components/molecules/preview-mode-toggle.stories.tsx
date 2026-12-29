import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { PreviewModeToggle } from '@memomori-app/shade/file/components/molecules/preview-mode-toggle'

const meta = {
  title: 'Molecules/PreviewModeToggle',
  component: PreviewModeToggle,
  args: { enabled: true, onChange: fn() },
  globals: { viewport: { value: 'laptop', isRotated: false } },
} satisfies Meta<typeof PreviewModeToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Enabled: Story = {}

export const Disabled: Story = { args: { enabled: false } }
