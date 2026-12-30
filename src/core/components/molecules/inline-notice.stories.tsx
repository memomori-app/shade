import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { InlineNotice } from '@memomori-app/shade/core/components/molecules/inline-notice'

const meta = {
  title: 'Molecules/InlineNotice',
  component: InlineNotice,
  decorators: [
    (Story) => (
      <div className="max-w-md p-6">
        <Story />
      </div>
    ),
  ],
  args: {
    children: 'Share links need a paid plan.',
    action: <Button size="sm">Subscribe</Button>,
  },
} satisfies Meta<typeof InlineNotice>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const LongMessage: Story = {
  args: {
    children:
      'Paused when it went to the trash. Nobody can open it until you turn it on.',
    action: (
      <Button variant="outline" size="sm">
        Turn on link
      </Button>
    ),
  },
}
