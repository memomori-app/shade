import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { NewFolderInput } from '@memomori-app/shade/file/components/molecules/new-folder-input'

const meta = {
  title: 'Molecules/NewFolderInput',
  component: NewFolderInput,
  args: { depth: 0, pending: false, onSubmit: fn(), onCancel: fn() },
} satisfies Meta<typeof NewFolderInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Nested: Story = { args: { depth: 2 } }

export const Pending: Story = { args: { pending: true } }
