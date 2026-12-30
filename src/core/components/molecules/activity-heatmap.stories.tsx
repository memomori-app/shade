import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ActivityHeatmap,
  type ActivityLevel,
  type HeatmapDay,
} from '@memomori-app/shade/core/components/molecules/activity-heatmap'

const START = new Date(2026, 0, 5)
const TODAY = 361

function weeksOf(levelOn: (day: number) => number): HeatmapDay[][] {
  return Array.from({ length: 53 }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = week * 7 + weekday
      const date = new Date(2026, 0, START.getDate() + day)
      const level = levelOn(day) as ActivityLevel
      return {
        date,
        level,
        title: `Level ${level} on ${date.toDateString()}`,
        future: day > TODAY,
      }
    }),
  )
}

const months = Array.from({ length: 53 }, (_, week) =>
  week % 9 === 0 ? `W${week + 1}` : null,
)

const meta = {
  title: 'Molecules/ActivityHeatmap',
  component: ActivityHeatmap,
  args: {
    weeks: weeksOf((day) => (day * day + 3 * day) % 5),
    months,
    label: 'Changes over the last year',
  },
} satisfies Meta<typeof ActivityHeatmap>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Quiet: Story = { args: { weeks: weeksOf(() => 0) } }

export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
}
