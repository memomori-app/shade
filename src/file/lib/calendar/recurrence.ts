import { DAY_MS } from '@memomori-app/shade/core/utils/format'

const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']
const FREQUENCIES = [
  'SECONDLY',
  'MINUTELY',
  'HOURLY',
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'YEARLY',
] as const
const YEAR_DAYS = 366

type Frequency = (typeof FREQUENCIES)[number]

export type Weekday = { day: number; nth: number }

export type Rule = {
  frequency: Frequency
  interval: number
  count: number | null
  until: string | null
  weekStart: number
  weekdays: Weekday[]
  months: number[]
  monthDays: number[]
  yearDays: number[]
  weeks: number[]
  hours: number[]
  minutes: number[]
  positions: number[]
}

export type Repeats = { times: number[]; cutBefore: boolean; cutAfter: boolean }

export function readRule(value: string): Rule | null {
  const parts = new Map(
    value
      .toUpperCase()
      .split(';')
      .map((part) => part.trim().split('=') as [string, string]),
  )
  const frequency = FREQUENCIES.find((known) => known === parts.get('FREQ'))
  if (!frequency) return null
  const list = (name: string) => parts.get(name)?.split(',') ?? []
  const numbers = (name: string) =>
    list(name)
      .map(Number)
      .filter((number) => Number.isInteger(number))
  const positive = (name: string) => {
    const number = Number(parts.get(name))
    return number > 0 ? Math.floor(number) : null
  }
  return {
    frequency,
    interval: positive('INTERVAL') ?? 1,
    count: positive('COUNT'),
    until: parts.get('UNTIL') ?? null,
    weekStart: Math.max(0, WEEKDAYS.indexOf(parts.get('WKST') ?? 'MO')),
    weekdays: list('BYDAY').flatMap((written) => {
      const day = WEEKDAYS.indexOf(written.slice(-2))
      const nth = Number(written.slice(0, -2))
      return day < 0 || !Number.isInteger(nth) ? [] : [{ day, nth }]
    }),
    months: numbers('BYMONTH'),
    monthDays: numbers('BYMONTHDAY'),
    yearDays: numbers('BYYEARDAY'),
    weeks: numbers('BYWEEKNO'),
    hours: numbers('BYHOUR'),
    minutes: numbers('BYMINUTE'),
    positions: numbers('BYSETPOS'),
  }
}

const dayOf = (time: number) => Math.floor(time / DAY_MS)
const dayAt = (year: number, month: number) => dayOf(Date.UTC(year, month, 1))
const weekdayOf = (day: number) => (((day + 4) % 7) + 7) % 7

function monthOf(time: number) {
  const date = new Date(time)
  return (date.getUTCFullYear() - 1970) * 12 + date.getUTCMonth()
}

function isNth(wanted: number[], position: number, length: number) {
  return wanted.includes(position) || wanted.includes(position - length - 1)
}

function weekOneOf(year: number, weekStart: number) {
  const fourth = dayAt(year, 0) + 3
  return fourth - ((weekdayOf(fourth) - weekStart + 7) % 7)
}

function inWeeks(day: number, year: number, { weeks, weekStart }: Rule) {
  return [year - 1, year, year + 1].some((of) => {
    const first = weekOneOf(of, weekStart)
    const length = (weekOneOf(of + 1, weekStart) - first) / 7
    const week = Math.floor((day - first) / 7) + 1
    return week >= 1 && week <= length && isNth(weeks, week, length)
  })
}

function withDefaults(rule: Rule, start: number): Rule {
  const date = new Date(start)
  const { frequency } = rule
  const bare =
    !rule.weekdays.length && !rule.monthDays.length && !rule.yearDays.length
  const next = { ...rule }
  if (bare && (frequency === 'WEEKLY' || rule.weeks.length))
    next.weekdays = [{ day: date.getUTCDay(), nth: 0 }]
  else if (bare && (frequency === 'MONTHLY' || frequency === 'YEARLY')) {
    next.monthDays = [date.getUTCDate()]
    if (frequency === 'YEARLY' && !rule.months.length)
      next.months = [date.getUTCMonth() + 1]
  }
  if (!rule.hours.length) next.hours = [date.getUTCHours()]
  if (!rule.minutes.length) next.minutes = [date.getUTCMinutes()]
  return next
}

function matches(rule: Rule, day: number): boolean {
  const date = new Date(day * DAY_MS)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const monthStart = dayAt(year, month)
  const monthEnd = dayAt(year, month + 1)
  const yearStart = dayAt(year, 0)
  const yearEnd = dayAt(year + 1, 0)
  const { months, monthDays, yearDays, weeks, weekdays, frequency } = rule
  if (months.length && !months.includes(month + 1)) return false
  if (
    monthDays.length &&
    !isNth(monthDays, day - monthStart + 1, monthEnd - monthStart)
  )
    return false
  if (
    yearDays.length &&
    !isNth(yearDays, day - yearStart + 1, yearEnd - yearStart)
  )
    return false
  if (weeks.length && !inWeeks(day, year, rule)) return false
  if (!weekdays.length) return true
  const inMonth = frequency === 'MONTHLY' || months.length > 0
  const first = inMonth ? monthStart : yearStart
  const end = inMonth ? monthEnd : yearEnd
  return weekdays.some(
    ({ day: weekday, nth }) =>
      weekday === weekdayOf(day) &&
      (nth === 0 ||
        nth === Math.floor((day - first) / 7) + 1 ||
        nth === -Math.floor((end - 1 - day) / 7) - 1),
  )
}

function periodOf(rule: Rule, start: number) {
  const { frequency, interval } = rule
  const day = dayOf(start)
  const year = new Date(start).getUTCFullYear()
  const month = monthOf(start)
  const week = day - ((weekdayOf(day) - rule.weekStart + 7) % 7)
  switch (frequency) {
    case 'DAILY':
      return {
        span: (index: number) => [day + index * interval, 1] as const,
        near: (time: number) => (dayOf(time) - day) / interval,
      }
    case 'WEEKLY':
      return {
        span: (index: number) => [week + index * 7 * interval, 7] as const,
        near: (time: number) => (dayOf(time) - week) / (7 * interval),
      }
    case 'MONTHLY':
      return {
        span: (index: number) => {
          const at = month + index * interval
          const first = dayAt(1970, at)
          return [first, dayAt(1970, at + 1) - first] as const
        },
        near: (time: number) => (monthOf(time) - month) / interval,
      }
    case 'YEARLY':
      return {
        span: (index: number) => {
          const first = dayAt(year + index * interval, 0)
          return [first, dayAt(year + index * interval + 1, 0) - first] as const
        },
        near: (time: number) =>
          (new Date(time).getUTCFullYear() - year) / interval,
      }
    default:
      return null
  }
}

/**
 * The start times of a repeating event: at most `limit` before `now` and `limit`
 * from it on, none more than a year ahead. Times are local to the event.
 */
export function repeat(
  written: Rule,
  start: number,
  { until, now, limit }: { until: number; now: number; limit: number },
): Repeats {
  const period = periodOf(written, start)
  if (!period) return { times: [start], cutBefore: false, cutAfter: false }
  const rule = withDefaults(written, start)
  const horizon = Math.max(now, start) + YEAR_DAYS * DAY_MS
  const last = Math.min(until, horizon)
  const seconds = ((start % 60_000) + 60_000) % 60_000

  const timesIn = (index: number) => {
    const [first, length] = period.span(index)
    const times: number[] = []
    for (let day = first; day < first + length; day++) {
      if (!matches(rule, day)) continue
      for (const hour of rule.hours)
        for (const minute of rule.minutes)
          times.push(
            day * DAY_MS + hour * 3_600_000 + minute * 60_000 + seconds,
          )
    }
    times.sort((a, b) => a - b)
    const { positions } = rule
    return positions.length
      ? times.filter((_, at) => isNth(positions, at + 1, times.length))
      : times
  }

  const end = Math.floor(period.near(last)) + 1
  function* from(index: number) {
    for (; index <= end; index++)
      for (const time of timesIn(index))
        if (time > start && time <= last) yield time
  }

  const current = Math.max(0, Math.floor(period.near(now)))
  const later: number[] = [start]
  for (const time of from(rule.count === null ? current : 0)) {
    if (later.length === rule.count) break
    later.push(time)
  }
  let before = later.filter((time) => time < now)
  const after = later.filter((time) => time >= now)
  if (rule.count === null)
    for (let index = current - 1; index >= 0 && before.length <= limit; index--)
      before = [
        ...timesIn(index).filter(
          (time) => time > start && time <= last && time < now,
        ),
        ...before,
      ]
  before.sort((a, b) => a - b)
  return {
    times: [...before.slice(-limit), ...after.slice(0, limit)],
    cutBefore: before.length > limit,
    cutAfter:
      after.length > limit || (until > horizon && later.length !== rule.count),
  }
}
