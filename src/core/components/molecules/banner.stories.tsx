import type { Meta, StoryObj } from '@storybook/react-vite'
import { CreditCard, TriangleAlert } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Banner } from '@memomori-app/shade/core/components/molecules/banner'

const meta = {
  title: 'Molecules/Banner',
  component: Banner,
  args: {
    icon: <CreditCard />,
    children: 'Your last payment failed. Update your card.',
    action: (
      <Button variant="outline" size="sm">
        Billing
      </Button>
    ),
  },
} satisfies Meta<typeof Banner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Alert: Story = {
  args: {
    icon: <TriangleAlert />,
    role: 'alert',
    children: 'Not saved. Remove %00 from the link on line 4.',
    action: undefined,
  },
}
