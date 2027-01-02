import { DAY_MS } from '@memomori-app/shade/core/utils/format'
import {
  readComponents,
  readText,
  type Component,
  type Property,
} from '@memomori-app/shade/file/lib/calendar/lines'
import {
  readRule,
  repeat,
  workLimit,
  type Rule,
  type Work,
} from '@memomori-app/shade/file/lib/calendar/recurrence'
import { repeatWords } from '@memomori-app/shade/file/lib/calendar/repeat-words'
import {
  readDuration,
  readTime,
  type WrittenTime,
} from '@memomori-app/shade/file/lib/calendar/time'
import {
  toWall,
  zoneFinder,
  type Zone,
} from '@memomori-app/shade/file/lib/calendar/zone'

export type Guest = { name: string; reply: string }

export type CalendarEvent = {
  title: string
  location: string
  description: string
  links: string[]
  status: 'confirmed' | 'tentative' | 'cancelled'
  organizer: string
  guests: Guest[]
  repeats: { words: string; until: number | null } | null
}

/** Times are milliseconds of the reader's own clock, read as if it were UTC. */
export type Occurrence = {
  event: CalendarEvent
  start: number
  end: number
  allDay: boolean
  home: {
    start: number
    end: number
    zone: string
    endZone: string
    unknown: string | null
  } | null
}

export type Calendar = {
  ok: true
  name: string
  past: Occurrence[]
  upcoming: Occurrence[]
  today: number
  oneEvent: boolean
  cutBefore: boolean
  cutAfter: boolean
  unreadable: number
}

export type ParsedCalendar =
  | Calendar
  | { ok: false; error: string; empty: boolean }

const MAX_REPEATS = 400
const MAX_TOTAL_REPEATS = 50_000
const DATE_WORK = 50
const LINK_PROPERTIES = new Set([
  'URL',
  'CONFERENCE',
  'X-GOOGLE-CONFERENCE',
  'X-MICROSOFT-SKYPETEAMSMEETINGURL',
])

type Time = WrittenTime & { zone: Zone }

type ReadEvent = {
  uid: string
  event: CalendarEvent
  start: Time
  duration: number
  endZone: Zone
  replaces: Time | null
  rule: Rule | null
  until: number | null
  sequence: number
  properties: Property[]
}

const instantOf = ({ wall, zone }: Time) => zone.toInstant(wall)
const dayOf = (wall: number) => Math.floor(wall / DAY_MS)

function personOf({ params, value }: Property): string {
  return (params.CN || value.replace(/^mailto:/i, '')).trim()
}

export function parseCalendar(
  text: string,
  {
    now = Date.now(),
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    maxRepeats = MAX_REPEATS,
  }: { now?: number; timeZone?: string; maxRepeats?: number } = {},
): ParsedCalendar {
  if (!text.trim())
    return { ok: false, error: 'This calendar is empty.', empty: true }
  if (!/^\s*BEGIN:V(CALENDAR|EVENT)\s*$/im.test(text))
    return { ok: false, error: 'This file isn’t a calendar.', empty: false }

  const root = readComponents(text)
  const calendars = root.children.filter(({ name }) => name === 'VCALENDAR')
  const components = [root, ...calendars].flatMap(({ children }) => children)
  const calendarValue = (name: string) =>
    calendars
      .flatMap(({ properties }) => properties)
      .find((property) => property.name === name)?.value
  const zoneOf = zoneFinder(components, timeZone)
  const allCancelled =
    calendarValue('METHOD')?.trim().toUpperCase() === 'CANCEL'

  const written = components.filter(({ name }) => name === 'VEVENT')
  const events = written
    .map((component, index) =>
      readEvent(component, { index, zoneOf, cancelled: allCancelled }),
    )
    .filter((event) => event !== null)
  const unreadable = written.length - events.length
  if (!events.length)
    return {
      ok: false,
      error: unreadable
        ? 'The events in this calendar can’t be read.'
        : 'This calendar has no events.',
      empty: !unreadable,
    }

  const changes = new Map<string, Map<string, ReadEvent>>()
  const series: ReadEvent[] = []
  const newest = new Map<string, number>()
  for (const { uid, replaces, sequence } of events)
    if (!replaces)
      newest.set(uid, Math.max(sequence, newest.get(uid) ?? sequence))
  for (const event of events) {
    if (!event.replaces) {
      if (event.sequence === newest.get(event.uid)) series.push(event)
      continue
    }
    const ofSeries = changes.get(event.uid) ?? new Map<string, ReadEvent>()
    const key = keyOf(event.replaces)
    const known = ofSeries.get(key)
    if (!known || known.sequence <= event.sequence) ofSeries.set(key, event)
    changes.set(event.uid, ofSeries)
  }

  const nowWall = toWall(now, timeZone)
  const today = dayOf(nowWall) * DAY_MS
  const repeating = series.filter(({ event }) => event.repeats).length
  const limit = Math.min(
    maxRepeats,
    Math.max(1, Math.floor(MAX_TOTAL_REPEATS / repeating)),
  )
  const occurrences: Occurrence[] = []
  const repeatsOf = new Map<string, CalendarEvent['repeats']>()
  const work = workLimit()
  let cutBefore = false
  let cutAfter = false
  for (const event of series) {
    const skip = changes.get(event.uid)
    const found = startsOf(event, { today, limit, skip, zoneOf, work })
    if (event.event.repeats) repeatsOf.set(event.uid, event.event.repeats)
    cutBefore ||= found.cutBefore
    cutAfter ||= found.cutAfter
    for (const start of found.starts)
      occurrences.push(occurrenceOf(event, start, timeZone))
  }
  for (const [uid, ofSeries] of changes)
    for (const event of ofSeries.values()) {
      event.event.repeats = repeatsOf.get(uid) ?? event.event.repeats
      occurrences.push(occurrenceOf(event, event.start, timeZone))
    }

  occurrences.sort(
    (a, b) => a.start - b.start || Number(b.allDay) - Number(a.allDay),
  )
  const isPast = ({ start, end }: Occurrence) =>
    Math.max(end, start + 1) <= today
  return {
    ok: true,
    name: readText(
      calendarValue('X-WR-CALNAME') ?? calendarValue('NAME') ?? '',
    ).trim(),
    past: occurrences.filter(isPast),
    upcoming: occurrences.filter((occurrence) => !isPast(occurrence)),
    today,
    oneEvent: new Set(events.map(({ uid }) => uid)).size === 1,
    cutBefore,
    cutAfter,
    unreadable,
  }
}

type ZoneOf = ReturnType<typeof zoneFinder>

function timeOf({ params, value }: Property, zoneOf: ZoneOf): Time | null {
  const time = readTime(value)
  return time && { ...time, zone: zoneOf(params.TZID, time.utc) }
}

function timesOf(
  properties: Property[],
  name: string,
  { zoneOf, work }: { zoneOf: ZoneOf; work: Work },
): Time[] {
  return properties
    .filter((property) => property.name === name)
    .flatMap((property) =>
      property.value.split(',').flatMap((value) => {
        work.left -= DATE_WORK
        if (work.left <= 0) return []
        return (
          timeOf({ ...property, value: value.split('/')[0]! }, zoneOf) ?? []
        )
      }),
    )
}

function readEvent(
  { properties }: Component,
  {
    index,
    zoneOf,
    cancelled,
  }: { index: number; zoneOf: ZoneOf; cancelled: boolean },
): ReadEvent | null {
  const find = (name: string) =>
    properties.find((property) => property.name === name)
  const textOf = (name: string) => readText(find(name)?.value ?? '').trim()
  const written = find('DTSTART')
  const start = written && timeOf(written, zoneOf)
  if (!start) return null

  const writtenEnd = find('DTEND')
  const end = writtenEnd && timeOf(writtenEnd, zoneOf)
  const duration = start.dateOnly
    ? Math.max(
        DAY_MS,
        end
          ? (dayOf(end.wall) - dayOf(start.wall)) * DAY_MS
          : readDuration(textOf('DURATION')),
      )
    : end
      ? Math.max(0, instantOf(end) - instantOf(start))
      : readDuration(textOf('DURATION'))

  const status = textOf('STATUS').toUpperCase()
  const replaces = find('RECURRENCE-ID')
  const rule = readRule(find('RRULE')?.value ?? '')
  const until = rule && lastWall(rule.until, start)
  const organizer = find('ORGANIZER')
  return {
    uid: textOf('UID') || `unnamed ${index}`,
    event: {
      title: textOf('SUMMARY') || 'Untitled event',
      location: textOf('LOCATION'),
      description: textOf('DESCRIPTION'),
      links: [
        ...new Set(
          properties
            .filter(({ name }) => LINK_PROPERTIES.has(name))
            .map(({ value }) => value.trim())
            .filter((value) => /^https?:\/\//i.test(value)),
        ),
      ],
      status:
        cancelled || status === 'CANCELLED'
          ? 'cancelled'
          : status === 'TENTATIVE'
            ? 'tentative'
            : 'confirmed',
      organizer: organizer ? personOf(organizer) : '',
      guests: properties
        .filter(
          ({ name, params }) =>
            name === 'ATTENDEE' &&
            !/^(ROOM|RESOURCE)$/i.test(params.CUTYPE ?? ''),
        )
        .map((property) => ({
          name: personOf(property),
          reply: (property.params.PARTSTAT ?? '').toLowerCase(),
        })),
      repeats: rule && {
        words: repeatWords(rule),
        until: until === null ? null : dayOf(until) * DAY_MS,
      },
    },
    start,
    duration,
    endZone: end?.zone ?? start.zone,
    replaces: replaces ? timeOf(replaces, zoneOf) : null,
    rule,
    until,
    sequence: Number(textOf('SEQUENCE')) || 0,
    properties,
  }
}

function keyOf(time: Time): string {
  return time.dateOnly ? `day ${dayOf(time.wall)}` : `at ${instantOf(time)}`
}

function startsOf(
  { start, rule, until, properties }: ReadEvent,
  {
    today,
    limit,
    skip,
    zoneOf,
    work,
  }: {
    today: number
    limit: number
    skip: ReadonlyMap<string, unknown> | undefined
    zoneOf: ZoneOf
    work: Work
  },
): { starts: Time[]; cutBefore: boolean; cutAfter: boolean } {
  const found = rule
    ? repeat(rule, start.wall, {
        until: until ?? Infinity,
        now: today,
        limit,
        work,
      })
    : { times: [start.wall], cutBefore: false, cutAfter: false }
  const repeated = found.times.map((wall) => ({
    ...start,
    wall: start.dateOnly ? dayOf(wall) * DAY_MS : wall,
  }))
  const added = timesOf(properties, 'RDATE', { zoneOf, work })
  const removed = new Set(
    timesOf(properties, 'EXDATE', { zoneOf, work }).map(keyOf),
  )
  if (!start.dateOnly && !added.length && !removed.size && !skip?.size)
    return { ...found, starts: repeated }
  const skipped = (key: string) => removed.has(key) || skip?.has(key)
  const starts = new Map<string, Time>()
  for (const time of [...repeated, ...added]) {
    const key = keyOf(time)
    if (!skipped(key) && !skipped(`day ${dayOf(time.wall)}`))
      starts.set(key, time)
  }
  const spent = work.left <= 0
  return {
    starts: [...starts.values()],
    cutBefore: found.cutBefore || spent,
    cutAfter: found.cutAfter || spent,
  }
}

function lastWall(until: string | null, start: Time): number | null {
  const last = until === null ? null : readTime(until)
  if (!last) return null
  if (last.dateOnly) return last.wall + DAY_MS - 1
  if (!last.utc || start.dateOnly) return last.wall
  return start.zone.toWall(last.wall)
}

function occurrenceOf(
  { event, duration, endZone }: ReadEvent,
  start: Time,
  timeZone: string,
): Occurrence {
  if (start.dateOnly)
    return {
      event,
      start: start.wall,
      end: start.wall + duration,
      allDay: true,
      home: null,
    }
  const instant = instantOf(start)
  const shown = {
    event,
    start: toWall(instant, timeZone),
    end: toWall(instant + duration, timeZone),
    allDay: false,
  }
  const homeEnd = endZone.toWall(instant + duration)
  const named = start.zone.name ?? endZone.name
  const unknown = [start.zone, endZone].find(({ known }) => !known)
  const away =
    named !== null &&
    (unknown || start.wall !== shown.start || homeEnd !== shown.end)
  return {
    ...shown,
    home: away
      ? {
          start: start.wall,
          end: homeEnd,
          zone: start.zone.name ?? 'UTC',
          endZone: endZone.name ?? 'UTC',
          unknown: unknown?.name ?? null,
        }
      : null,
  }
}
