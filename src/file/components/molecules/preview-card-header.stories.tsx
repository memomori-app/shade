import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { PreviewCardHeader } from '@memomori-app/shade/file/components/molecules/preview-card-header'

const meta = {
  title: 'Molecules/PreviewCardHeader',
  component: PreviewCardHeader,
  args: {
    path: 'trips/kyoto.md',
    children: (
      <Button variant="outline" size="sm">
        View
      </Button>
    ),
  },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PreviewCardHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongPath: Story = {
  args: {
    path: 'trips/a folder with a long name/a note whose own name does not fit beside it.md',
  },
}
