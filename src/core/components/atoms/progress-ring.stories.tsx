import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ProgressRing,
  type ProgressStatus,
} from '@memomori-app/shade/core/components/atoms/progress-ring'

const backgroundClass: Record<ProgressStatus, string> = {
  'in-progress': 'bg-primary text-on-primary',
  failure: 'bg-danger-solid text-white',
}

const meta = {
  title: 'Atoms/ProgressRing',
  component: ProgressRing,
  args: { ratio: 0.4, status: 'in-progress' },
  decorators: [
    (Story, { args }) => (
      <div
        className={`relative flex size-14 items-center justify-center rounded-full ${backgroundClass[args.status]}`}
      >
        <Story />
        <span className="relative text-xs font-semibold tabular-nums">2/5</span>
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressRing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Complete: Story = { args: { ratio: 1 } }
export const Failure: Story = { args: { ratio: 0.6, status: 'failure' } }
