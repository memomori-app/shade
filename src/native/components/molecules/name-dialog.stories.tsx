import type { Meta, StoryObj } from '@storybook/react-vite'
import { NameDialog } from '@memomori-app/shade/native/components/molecules/name-dialog'
import { fn } from 'storybook/test'

const meta = {
  title: 'Molecules/NameDialog',
  component: NameDialog,
  args: {
    open: true,
    title: 'New note',
    placeholder: 'Untitled',
    suffix: '.md',
    onSubmit: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof NameDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Invalid: Story = {
  args: { defaultValue: 'ferns', fieldError: 'That name is taken.' },
}
