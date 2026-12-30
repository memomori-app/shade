import type { Meta, StoryObj } from '@storybook/react-vite'
import { Dialog } from '@memomori-app/shade/native/components/atoms/dialog'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/Dialog',
  component: Dialog,
  args: {
    open: true,
    title: 'Water the ferns',
    description: 'They like damp soil.',
    onClose: fn(),
    children: <Button size="touch">Done</Button>,
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Phone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

export const Tablet: Story = {
  globals: { viewport: { value: 'laptop', isRotated: false } },
}
