import { DAY_MS } from '@memomori-app/shade/core/utils/format'
import type { Component } from '@memomori-app/shade/file/lib/calendar/lines'
import {
  readRule,
  repeat,
  workLimit,
  type Work,
} from '@memomori-app/shade/file/lib/calendar/recurrence'
import { readTime, utcDate } from '@memomori-app/shade/file/lib/calendar/time'

export type Zone = {
  name: string | null
  known: boolean
  toInstant: (wall: number) => number
  toWall: (instant: number) => number
}

const MAX_OFFSETS = 20_000
const MAX_OBSERVANCES = 100
const MAX_DATES = 100
const OBSERVANCE_WORK = 20

const MAX_FORMATS = 600

const wallFormats = new Map<string, Intl.DateTimeFormat>()

function wallFormat(id: string): Intl.DateTimeFormat | null {
  const key = id.toLowerCase()
  const known = wallFormats.get(key)
  if (known) return known
  try {
    const format = new Intl.DateTimeFormat('en-US', {
      timeZone: id,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
    if (wallFormats.size >= MAX_FORMATS) wallFormats.clear()
    wallFormats.set(key, format)
    return format
  } catch {
    return null
  }
}

function readWall(instant: number, id: string): number {
  const at: Record<string, number> = {}
  for (const { type, value } of wallFormat(id)!.formatToParts(instant))
    at[type] = Number(value)
  return (
    utcDate(at.year!, at.month! - 1, at.day!) +
    ((at.hour! * 60 + at.minute!) * 60 + at.second!) * 1000
  )
}

const offsetsByZone = new Map<string, Map<number, number>>()

function offsetAtMidnight(day: number, id: string): number {
  let offsets = offsetsByZone.get(id)
  if (!offsets) offsetsByZone.set(id, (offsets = new Map()))
  const known = offsets.get(day)
  if (known !== undefined) return known
  const midnight = day * DAY_MS
  const offset = readWall(midnight, id) - midnight
  if (offsets.size >= MAX_OFFSETS) offsets.clear()
  offsets.set(day, offset)
  return offset
}

export function toWall(instant: number, id: string): number {
  const day = Math.floor(instant / DAY_MS)
  const offset = offsetAtMidnight(day, id)
  return offset === offsetAtMidnight(day + 1, id)
    ? instant + offset
    : readWall(instant, id)
}

const UTC: Zone = {
  name: null,
  known: true,
  toInstant: (wall) => wall,
  toWall: (instant) => instant,
}

export function namedZone(id: string): Zone | null {
  if (/^(etc\/)?(utc|gmt|z|zulu)$/i.test(id)) return UTC
  if (!wallFormat(id)) return null
  const offsetAt = (instant: number) => toWall(instant, id) - instant
  return {
    name: id.split('/').at(-1)!.replaceAll('_', ' '),
    known: true,
    toInstant: (wall) => wall - offsetAt(wall - offsetAt(wall)),
    toWall: (instant) => toWall(instant, id),
  }
}

function readOffset(value = ''): number {
  const [, sign, hours, minutes, seconds] =
    /^([+-])(\d\d)(\d\d)(\d\d)?$/.exec(value.trim()) ?? []
  const size =
    Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + Number(seconds ?? 0)
  return (sign === '-' ? -size : size) * 1000
}

function writtenZone(
  id: string,
  { children }: Component,
  work: Work,
): Zone | null {
  const observances = children
    .slice(0, MAX_OBSERVANCES)
    .flatMap(({ properties }) => {
      const valueOf = (name: string) =>
        properties.find((property) => property.name === name)?.value
      const start = readTime(valueOf('DTSTART') ?? '')
      if (!start) return []
      const until = readTime(readRule(valueOf('RRULE') ?? '')?.until ?? '')
      return {
        start: start.wall,
        offset: readOffset(valueOf('TZOFFSETTO')),
        rule: readRule(valueOf('RRULE') ?? ''),
        until: until ? until.wall + DAY_MS : Infinity,
        dates: properties
          .filter(({ name }) => name === 'RDATE')
          .flatMap(({ value }) => value.split(','))
          .flatMap((date) => readTime(date)?.wall ?? [])
          .slice(-MAX_DATES),
      }
    })
  if (!observances.length) return null

  const starts = observances
    .map(({ start, offset }) => ({ at: start, offset }))
    .sort((a, b) => a.at - b.at)
  const changesByYear = new Map<number, { at: number; offset: number }[]>()
  const changesIn = (year: number) => {
    const known = changesByYear.get(year)
    if (known) return known
    work.left -= observances.length * OBSERVANCE_WORK
    if (work.left <= 0) return starts
    const now = utcDate(year + 1, 0, 1)
    const changes = observances
      .flatMap(({ start, offset, rule, until, dates }) => {
        const times = rule
          ? repeat(rule, start, { until, now, limit: 3, work }).times
          : [start]
        work.left -= dates.length
        return [...times, ...(work.left > 0 ? dates : [])].map((at) => ({
          at,
          offset,
        }))
      })
      .sort((a, b) => a.at - b.at)
    changesByYear.set(year, changes)
    return changes
  }
  const offsetAt = (wall: number) => {
    const changes = changesIn(new Date(wall).getUTCFullYear())
    return (changes.findLast(({ at }) => at <= wall) ?? changes[0]!).offset
  }
  return {
    name: id,
    known: true,
    toInstant: (wall) => wall - offsetAt(wall),
    toWall: (instant) => instant + offsetAt(instant + offsetAt(instant)),
  }
}

export function zoneFinder(calendars: Component[], readerZone: string) {
  const reader = namedZone(readerZone) ?? UTC
  const written = new Map(
    calendars
      .filter(({ name }) => name === 'VTIMEZONE')
      .map((component) => [
        component.properties.find(({ name }) => name === 'TZID')?.value.trim(),
        component,
      ]),
  )
  const found = new Map<string, Zone>()
  const work = workLimit()

  function find(id: string): Zone {
    const parts = id.split('/')
    const place = (size: number) =>
      parts.length >= size ? namedZone(parts.slice(-size).join('/')) : null
    const component = written.get(id)
    return (
      place(3) ||
      place(2) ||
      (component && writtenZone(id, component, work)) ||
      namedZone(id) || { ...reader, name: id, known: false }
    )
  }

  return (id: string | undefined, utc: boolean): Zone => {
    if (utc) return UTC
    if (!id) return { ...reader, name: null }
    const zone = found.get(id) ?? find(id)
    found.set(id, zone)
    return zone
  }
}
