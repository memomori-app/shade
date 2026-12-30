import type { Meta, StoryObj } from '@storybook/react-vite'
import { InlineConfirm } from '@memomori-app/shade/core/components/molecules/inline-confirm'

const meta = {
  title: 'Molecules/InlineConfirm',
  component: InlineConfirm,
  args: {
    title: 'Add a site to your plan',
    description:
      'Your plan includes 1 site. This one adds $8 / month to your plan, and your card is charged now for the rest of this billing period.',
    confirmLabel: 'Pay and publish',
    pending: false,
    onConfirm: () => {},
    onClose: () => {},
  },
} satisfies Meta<typeof InlineConfirm>

export default meta
type Story = StoryObj<typeof meta>

export const Charge: Story = {}

export const Destructive: Story = {
  args: {
    title: 'Unpublish site',
    description:
      'fuji.example.com goes offline within a minute. You can redeploy it for 30 days.',
    confirmLabel: 'Unpublish',
    destructive: true,
  },
}

export const Pending: Story = { args: { pending: true } }
