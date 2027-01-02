import { DAY_MS } from '@memomori-app/shade/core/utils/format'
import type { Occurrence } from '@memomori-app/shade/file/lib/calendar/calendar'

type Span = { start: number; end: number }

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' })

const TIME = { hour: 'numeric', minute: '2-digit' } as const
const DATE = { month: 'short', day: 'numeric' } as const
const DAY = { weekday: 'short', ...DATE } as const

const time = format(TIME)
const date = format(DATE)
const dateTime = format({ ...DATE, ...TIME })
const day = format(DAY)
const dayWithYear = format({ ...DAY, year: 'numeric' })
const longDay = format({ dateStyle: 'full' })

const dayOf = (wall: number) => Math.floor(wall / DAY_MS)
const yearOf = (wall: number) => new Date(wall).getUTCFullYear()

export function dayLabel(wall: number, today: number): string {
  return (yearOf(wall) === yearOf(today) ? day : dayWithYear).format(wall)
}

export function longDayLabel(wall: number): string {
  return longDay.format(wall)
}

export function nearDay(wall: number, today: number): string | null {
  const days = dayOf(wall) - dayOf(today)
  if (days === 0) return 'Today'
  return days === 1 ? 'Tomorrow' : null
}

function timeRange({ start, end }: Span): string {
  if (start === end) return time.format(start)
  if (dayOf(start) === dayOf(end)) return time.formatRange(start, end)
  if (end - start < DAY_MS) return `${time.format(start)} – ${time.format(end)}`
  return dateTime.formatRange(start, end)
}

export function timeLabel({ start, end, allDay }: Occurrence): string {
  if (!allDay) return timeRange({ start, end })
  const last = end - DAY_MS
  return last > start ? date.formatRange(start, last) : 'All day'
}

export function homeLabel({ start, home }: Occurrence): string | null {
  if (!home) return null
  if (home.unknown)
    return `As written for “${home.unknown}”, an unknown time zone`
  const on = (wall: number, shown: number) =>
    dayOf(wall) === dayOf(shown) ? '' : `${day.format(wall)}, `
  if (home.zone !== home.endZone)
    return [
      `${on(home.start, start)}${time.format(home.start)} in ${home.zone}`,
      `${on(home.end, home.start)}${time.format(home.end)} in ${home.endZone}`,
    ].join(' – ')
  const named = home.end - home.start < DAY_MS ? on(home.start, start) : ''
  return `${named}${timeRange(home)} in ${home.zone}`
}
