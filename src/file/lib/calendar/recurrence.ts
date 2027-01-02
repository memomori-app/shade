import { DAY_MS } from '@memomori-app/shade/core/utils/format'
import { utcDate } from '@memomori-app/shade/file/lib/calendar/time'

const HOUR_MS = 3_600_000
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
const CLOCK_STEPS: Partial<Record<Frequency, number>> = {
  SECONDLY: 1000,
  MINUTELY: 60_000,
  HOURLY: HOUR_MS,
}
const YEAR_DAYS = 366
const MAX_NTH = 53
const MAX_INTERVAL = 1_000_000
const MAX_WORK = 3_000_000
const TIME_WORK = 3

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

/** How much one file may still look through, in days and times. */
export type Work = { left: number }

export const workLimit = (): Work => ({ left: MAX_WORK })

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
  const numbers = (name: string, min: number, max: number) => [
    ...new Set(
      list(name)
        .filter((written) => written.trim())
        .map(Number)
        .filter(
          (number) =>
            Number.isInteger(number) &&
            number >= min &&
            number <= max &&
            (number !== 0 || min === 0),
        ),
    ),
  ]
  const positive = (name: string) => {
    const number = Number(parts.get(name))
    return number >= 1 ? Math.floor(number) : null
  }
  return {
    frequency,
    interval: Math.min(positive('INTERVAL') ?? 1, MAX_INTERVAL),
    count: positive('COUNT'),
    until: parts.get('UNTIL') ?? null,
    weekStart: Math.max(0, WEEKDAYS.indexOf(parts.get('WKST') ?? 'MO')),
    weekdays: [
      ...new Map(
        list('BYDAY').flatMap((written): [string, Weekday][] => {
          const day = WEEKDAYS.indexOf(written.slice(-2))
          const nth = Number(written.slice(0, -2))
          return day < 0 || !Number.isInteger(nth) || Math.abs(nth) > MAX_NTH
            ? []
            : [[`${nth} ${day}`, { day, nth }]]
        }),
      ).values(),
    ],
    months: numbers('BYMONTH', 1, 12),
    monthDays: numbers('BYMONTHDAY', -31, 31),
    yearDays: numbers('BYYEARDAY', -YEAR_DAYS, YEAR_DAYS),
    weeks: numbers('BYWEEKNO', -53, 53),
    hours: numbers('BYHOUR', 0, 23),
    minutes: numbers('BYMINUTE', 0, 59),
    positions: numbers('BYSETPOS', -YEAR_DAYS, YEAR_DAYS),
  }
}

const dayOf = (time: number) => Math.floor(time / DAY_MS)
const dayAt = (year: number, month: number) => dayOf(utcDate(year, month, 1))
const mod = (value: number, size: number) => ((value % size) + size) % size
const weekdayOf = (day: number) => mod(day + 4, 7)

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
  const step = CLOCK_STEPS[frequency]
  if (!rule.hours.length && !step) next.hours = [date.getUTCHours()]
  if (!rule.minutes.length && (!step || step === HOUR_MS))
    next.minutes = [date.getUTCMinutes()]
  return next
}

function matches(rule: Rule, day: number): boolean {
  const today = weekdayOf(day)
  if (rule.weekdays.length && !rule.weekdays.some(({ day }) => day === today))
    return false
  const date = new Date(day * DAY_MS)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const monthStart = dayAt(year, month)
  const monthEnd = dayAt(year, month + 1)
  const yearStart = dayAt(year, 0)
  const yearEnd = dayAt(year + 1, 0)
  const { months, monthDays, yearDays, weeks, weekdays, frequency } = rule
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
      weekday === today &&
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
    default: {
      const step = interval * CLOCK_STEPS[frequency]!
      return {
        span: null,
        at: (index: number) => start + index * step,
        near: (time: number) => (time - start) / step,
      }
    }
  }
}

/**
 * The start times of a repeating event: at most `limit` before `now` and `limit`
 * from it on, none more than a year ahead, and fewer when `work` runs out. Times
 * are local to the event.
 */
export function repeat(
  written: Rule,
  start: number,
  {
    until,
    now,
    limit,
    work,
  }: { until: number; now: number; limit: number; work: Work },
): Repeats {
  const period = periodOf(written, start)
  const rule = withDefaults(written, start)
  const horizon = Math.max(now, start) + YEAR_DAYS * DAY_MS
  const last = Math.min(until, horizon)
  const seconds = mod(start, 60_000)

  const timesOnClock = (time: number) => {
    work.left -= 1 + rule.weekdays.length
    const date = new Date(time)
    if (rule.months.length && !rule.months.includes(date.getUTCMonth() + 1))
      return []
    if (rule.hours.length && !rule.hours.includes(date.getUTCHours())) return []
    if (!matches(rule, dayOf(time))) return []
    work.left -= TIME_WORK
    if (rule.frequency === 'HOURLY')
      return rule.minutes.map(
        (minute) => time + (minute - date.getUTCMinutes()) * 60_000,
      )
    return !rule.minutes.length || rule.minutes.includes(date.getUTCMinutes())
      ? [time]
      : []
  }

  const timesIn = (index: number) => {
    if (!period.span) return atPositions(timesOnClock(period.at(index)))
    const [first, length] = period.span(index)
    const times: number[] = []
    for (let day = first; day < first + length && work.left > 0; day++) {
      work.left -= 1 + rule.weekdays.length
      const month = monthOf(day * DAY_MS)
      if (rule.months.length && !rule.months.includes(mod(month, 12) + 1)) {
        day = dayAt(1970, month + 1) - 1
        continue
      }
      if (!matches(rule, day)) continue
      work.left -= TIME_WORK * rule.hours.length * rule.minutes.length
      for (const hour of rule.hours)
        for (const minute of rule.minutes)
          times.push(day * DAY_MS + hour * HOUR_MS + minute * 60_000 + seconds)
    }
    return atPositions(times)
  }

  const atPositions = (times: number[]) => {
    times.sort((a, b) => a - b)
    const { positions } = rule
    return positions.length
      ? times.filter((_, at) => isNth(positions, at + 1, times.length))
      : times
  }

  const end = Math.floor(period.near(last)) + 1
  function* from(index: number) {
    for (; index <= end && work.left > 0; index++)
      for (const time of timesIn(index))
        if (time > start && time <= last) yield time
  }

  const current = Math.max(0, Math.floor(period.near(now)))
  const before: number[] = []
  const after: number[] = []
  const add = (time: number) => (time < now ? before : after).push(time)
  add(start)
  for (const time of from(rule.count === null ? current : 0)) {
    if (before.length + after.length === rule.count) break
    if (after.length > limit) break
    add(time)
  }
  if (rule.count === null)
    for (
      let index = Math.min(current - 1, end);
      index >= 0 && before.length <= limit && work.left > 0;
      index--
    )
      for (const time of timesIn(index))
        if (time > start && time <= last && time < now) before.push(time)
  before.sort((a, b) => a - b)
  const spent = work.left <= 0
  return {
    times: [...before.slice(-limit), ...after.slice(0, limit)],
    cutBefore: spent || before.length > limit,
    cutAfter:
      spent ||
      after.length > limit ||
      (until > horizon && before.length + after.length !== rule.count),
  }
}
