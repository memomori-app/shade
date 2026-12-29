import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { NewDirectoryInput } from '@memomori-app/shade/file/components/molecules/new-directory-input'

const meta = {
  title: 'Molecules/NewDirectoryInput',
  component: NewDirectoryInput,
  args: { depth: 0, pending: false, onSubmit: fn(), onCancel: fn() },
} satisfies Meta<typeof NewDirectoryInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Nested: Story = { args: { depth: 2 } }

export const Pending: Story = { args: { pending: true } }
