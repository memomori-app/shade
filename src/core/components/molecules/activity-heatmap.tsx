import { clsx } from 'clsx'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { formatWeekday } from '@memomori-app/shade/core/utils/format'

export type ActivityLevel = 0 | 1 | 2 | 3 | 4

export type HeatmapDay = {
  date: Date
  level: ActivityLevel
  title?: string
  future?: boolean
}

const levelClasses: Record<ActivityLevel, string> = {
  0: 'bg-surface-hover',
  1: 'bg-foreground/15',
  2: 'bg-foreground/43',
  3: 'bg-foreground/72',
  4: 'bg-foreground',
}

export function ActivityHeatmap({
  weeks,
  months,
  label,
}: {
  weeks: HeatmapDay[][]
  months: (string | null)[]
  label: string
}) {
  return (
    <Stack gap={2}>
      <Grid weeks={weeks} months={months} label={label} />
      <div className="flex items-center justify-between gap-4 text-xs text-muted">
        <span>{label}</span>
        <span aria-hidden className="hidden items-center gap-[3px] sm:flex">
          <span className="mr-1">Less</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              className={`size-3 rounded-[2px] ${levelClasses[level]}`}
            />
          ))}
          <span className="ml-1">More</span>
        </span>
      </div>
    </Stack>
  )
}

function Grid({
  weeks,
  months,
  label,
}: {
  weeks: HeatmapDay[][]
  months: (string | null)[]
  label: string
}) {
  return (
    <div role="img" aria-label={label} dir="rtl" className="overflow-x-auto">
      <div
        aria-hidden
        dir="ltr"
        className="grid w-max grid-flow-col grid-rows-[auto_repeat(7,auto)] gap-[3px] text-[11px] leading-none text-muted"
      >
        <span className="sticky left-0 bg-surface" />
        {weeks[0]?.map(({ date }, index) => (
          <span
            key={date.toISOString()}
            className="sticky left-0 flex h-3 items-center bg-surface pr-2"
          >
            {index % 2 === 0 && index < 6 && formatWeekday(date.getTime())}
          </span>
        ))}
        {weeks.map((week, index) => [
          <span
            key={`month-${week[0].date.toISOString()}`}
            className="h-4 w-0 overflow-visible whitespace-nowrap"
          >
            {months[index]}
          </span>,
          ...week.map((day) => (
            <span
              key={day.date.toISOString()}
              data-level={day.future ? undefined : day.level}
              title={day.future ? undefined : day.title}
              className={clsx(
                'size-3 rounded-[2px]',
                day.future ? 'invisible' : levelClasses[day.level],
              )}
            />
          )),
        ])}
      </div>
    </div>
  )
}
