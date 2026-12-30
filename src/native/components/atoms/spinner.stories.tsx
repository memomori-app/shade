import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'

const meta = {
  title: 'Atoms/Spinner',
  component: Spinner,
  args: {},
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Small: Story = {}
export const Large: Story = { args: { size: 'large' } }
