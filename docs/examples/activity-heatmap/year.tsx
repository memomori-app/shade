import {
  ActivityHeatmap,
  type ActivityLevel,
} from '@memomori-app/shade/core/components/molecules/activity-heatmap'

const START = new Date(2026, 0, 5)
const NAMES = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

const weeks = Array.from({ length: 52 }, (_, week) =>
  Array.from({ length: 7 }, (_, weekday) => {
    const day = week * 7 + weekday
    const date = new Date(START)
    date.setDate(START.getDate() + day)
    const level = ((day * day + 3 * day) % 5) as ActivityLevel
    return {
      date,
      level,
      title: `${level * 3} changes on ${date.toDateString()}`,
      future: false,
    }
  }),
)

const months = weeks.map(([monday]) =>
  monday!.date.getDate() <= 7 ? NAMES[monday!.date.getMonth()]! : null,
)

export default function Year() {
  return (
    <div className="w-full">
      <ActivityHeatmap weeks={weeks} months={months} label="Changes in 2026" />
    </div>
  )
}
