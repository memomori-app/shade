import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileViewModeToggle } from '@memomori-app/shade/file/components/molecules/file-view-mode-toggle'

const meta = {
  title: 'Molecules/FileViewModeToggle',
  component: FileViewModeToggle,
  args: { mode: 'list', onSelect: fn() },
} satisfies Meta<typeof FileViewModeToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Grid: Story = { args: { mode: 'grid' } }
