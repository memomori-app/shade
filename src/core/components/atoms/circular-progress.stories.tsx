import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  CircularProgress,
  type ProgressStatus,
} from '@memomori-app/shade/core/components/atoms/circular-progress'

const fabBgClass: Record<ProgressStatus, string> = {
  'in-progress': 'bg-primary text-on-primary',
  failure: 'bg-danger-solid text-white',
}

const meta = {
  title: 'Atoms/CircularProgress',
  component: CircularProgress,
  args: { ratio: 0.4, status: 'in-progress' },
  decorators: [
    (Story, { args }) => (
      <div
        className={`relative flex size-14 items-center justify-center rounded-full ${fabBgClass[args.status]}`}
      >
        <Story />
        <span className="relative text-xs font-semibold tabular-nums">2/5</span>
      </div>
    ),
  ],
} satisfies Meta<typeof CircularProgress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Complete: Story = { args: { ratio: 1 } }
export const Failure: Story = { args: { ratio: 0.6, status: 'failure' } }
