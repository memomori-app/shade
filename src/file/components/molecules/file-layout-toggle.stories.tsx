import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileLayoutToggle } from '@memomori-app/shade/file/components/molecules/file-layout-toggle'

const meta = {
  title: 'Molecules/FileLayoutToggle',
  component: FileLayoutToggle,
  args: { mode: 'list', onSelect: fn() },
} satisfies Meta<typeof FileLayoutToggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Grid: Story = { args: { mode: 'grid' } }
