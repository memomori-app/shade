import { clsx } from 'clsx'
import { useMemo, useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { DAY_MS, plural } from '@memomori-app/shade/core/utils/format'
import {
  EventDetails,
  EventPlace,
} from '@memomori-app/shade/file/components/molecules/event-details'
import {
  EventRow,
  EventStatus,
} from '@memomori-app/shade/file/components/molecules/event-row'
import {
  parseCalendar,
  type Calendar,
  type Occurrence,
} from '@memomori-app/shade/file/lib/calendar/calendar'
import {
  dayLabel,
  longDayLabel,
  nearDay,
  timeLabel,
} from '@memomori-app/shade/file/lib/calendar/labels'

export function CalendarView({
  content,
  pageSize = 50,
  now,
  timeZone,
  printed = false,
}: {
  content: string
  pageSize?: number
  now?: number
  timeZone?: string
  printed?: boolean
}) {
  const [opened] = useState(() => Date.now())
  const calendar = useMemo(
    () => parseCalendar(content, { now: now ?? opened, timeZone }),
    [content, now, opened, timeZone],
  )
  if (!calendar.ok)
    return calendar.empty ? (
      <Message fill title={calendar.error} />
    ) : (
      <Message
        fill
        role="alert"
        title="This calendar can’t be shown."
        description={calendar.error}
      />
    )
  return <Events calendar={calendar} pageSize={pageSize} printed={printed} />
}

function Events({
  calendar,
  pageSize,
  printed,
}: {
  calendar: Calendar
  pageSize: number
  printed: boolean
}) {
  const { past, upcoming, today, oneEvent, unreadable } = calendar
  const [morePast, setMorePast] = useState(0)
  const [pages, setPages] = useState(1)

  const main = oneEvent ? (upcoming[0] ?? past.at(-1)) : undefined
  const pastPages = morePast + (upcoming.length || main ? 0 : 1)
  const earlier = past.filter((occurrence) => occurrence !== main)
  const next = upcoming.filter((occurrence) => occurrence !== main)
  const shownEarlier = pastPages ? earlier.slice(-pastPages * pageSize) : []
  const shownNext = next.slice(0, pages * pageSize)
  const hiddenEarlier = earlier.length - shownEarlier.length
  const hiddenNext = next.length - shownNext.length

  return (
    <Stack gap={6}>
      {!main && calendar.name && (
        <h2 className="text-lg font-semibold text-foreground wrap-anywhere">
          {calendar.name}
        </h2>
      )}
      {unreadable > 0 && (
        <Text variant="error" role="alert">
          {plural(unreadable, 'event')} can’t be read.
        </Text>
      )}
      {printed && hiddenEarlier > 0 && (
        <Text variant="caption">
          {plural(hiddenEarlier, 'earlier event')} not shown.
        </Text>
      )}
      {!printed && hiddenEarlier > 0 && (
        <div className="print:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMorePast(morePast + 1)}
          >
            {pastPages ? 'Show more' : 'Show'} earlier events
          </Button>
        </div>
      )}
      {hiddenEarlier === 0 && calendar.cutBefore && pastPages > 0 && (
        <Text variant="caption">Older repeats are left out.</Text>
      )}
      {main ? (
        <>
          <Days occurrences={shownEarlier} today={today} printed={printed} />
          <EventCard occurrence={main} today={today} />
          <Days occurrences={shownNext} today={today} printed={printed} />
        </>
      ) : (
        <Days
          occurrences={[...shownEarlier, ...shownNext]}
          today={today}
          printed={printed}
        />
      )}
      {!upcoming.length && !main && (
        <Text variant="description">No upcoming events.</Text>
      )}
      {printed && hiddenNext > 0 ? (
        <Text variant="caption">
          {plural(hiddenNext, 'later event')} not shown.
        </Text>
      ) : hiddenNext > 0 ? (
        <div className="print:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPages(pages + 1)}
          >
            Show more events
          </Button>
        </div>
      ) : (
        calendar.cutAfter && (
          <Text variant="caption">Later repeats are left out.</Text>
        )
      )}
    </Stack>
  )
}

function Days({
  occurrences,
  today,
  printed,
}: {
  occurrences: Occurrence[]
  today: number
  printed: boolean
}) {
  const days: { day: number; occurrences: Occurrence[] }[] = []
  for (const occurrence of occurrences) {
    const day = Math.floor(occurrence.start / DAY_MS)
    if (days.at(-1)?.day === day) days.at(-1)!.occurrences.push(occurrence)
    else days.push({ day, occurrences: [occurrence] })
  }
  const twins = new Map<string, number>()
  const keyOf = ({ start, event }: Occurrence) => {
    const name = `${start} ${event.title}`
    const twin = twins.get(name) ?? 0
    twins.set(name, twin + 1)
    return `${name} ${twin}`
  }
  return days.map(({ day, occurrences }) => {
    const { start } = occurrences[0]!
    const near = nearDay(start, today)
    return (
      <section key={day}>
        <h3 className="border-b border-line-strong pb-1.5 text-sm font-semibold text-foreground">
          {near && `${near} · `}
          {dayLabel(start, today)}
        </h3>
        <ul>
          {occurrences.map((occurrence) => (
            <EventRow
              key={keyOf(occurrence)}
              occurrence={occurrence}
              expanded={printed}
            />
          ))}
        </ul>
      </section>
    )
  })
}

function EventCard({
  occurrence,
  today,
}: {
  occurrence: Occurrence
  today: number
}) {
  const { title, status } = occurrence.event
  const near = nearDay(occurrence.start, today)
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line-strong bg-surface-raised p-5 sm:p-6">
      <Stack gap={1}>
        <h2
          className={clsx(
            'text-xl font-semibold text-foreground wrap-anywhere',
            status === 'cancelled' && 'text-muted line-through',
          )}
        >
          {title}
        </h2>
        <EventStatus occurrence={occurrence} />
      </Stack>
      <Stack gap={0.5}>
        <p className="font-medium text-foreground">
          {near && `${near} · `}
          {longDayLabel(occurrence.start)}
        </p>
        <p className="text-foreground tabular-nums">{timeLabel(occurrence)}</p>
      </Stack>
      <div className="flex flex-col gap-2 empty:hidden">
        <EventPlace occurrence={occurrence} />
        <EventDetails occurrence={occurrence} />
      </div>
    </article>
  )
}
