import type {
  Rule,
  Weekday,
} from '@memomori-app/shade/file/lib/calendar/recurrence'

const UNITS = {
  SECONDLY: 'second',
  MINUTELY: 'minute',
  HOURLY: 'hour',
  DAILY: 'day',
  WEEKLY: 'week',
  MONTHLY: 'month',
  YEARLY: 'year',
}
const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]
const ORDINALS: Record<number, string> = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  [-1]: 'last',
}

const sentence = new Intl.ListFormat('en')

function daysOf({ frequency, weekdays, positions }: Rule): string {
  if (positions.length || !weekdays.length) return ''
  if (weekdays.every(({ nth }) => nth === 0))
    return frequency === 'WEEKLY'
      ? ` on ${sentence.format(weekdays.map(({ day }) => DAYS[day]!))}`
      : ''
  const named = (weekday: Weekday) =>
    ORDINALS[weekday.nth] && `the ${ORDINALS[weekday.nth]} ${DAYS[weekday.day]}`
  const names = weekdays.map(named)
  return frequency === 'MONTHLY' && names.every((name) => name !== undefined)
    ? ` on ${sentence.format(names)}`
    : ''
}

export function repeatWords(rule: Rule): string {
  const unit = UNITS[rule.frequency]
  const every =
    rule.interval === 1 ? `Every ${unit}` : `Every ${rule.interval} ${unit}s`
  const times = rule.count === null ? '' : `, ${rule.count} times`
  return `${every}${daysOf(rule)}${times}`
}
