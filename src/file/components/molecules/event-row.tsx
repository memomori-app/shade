import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { StatusTag } from '@memomori-app/shade/core/components/atoms/status-tag'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import {
  EventDetails,
  EventPlace,
  hasDetails,
} from '@memomori-app/shade/file/components/molecules/event-details'
import type { Occurrence } from '@memomori-app/shade/file/lib/calendar/calendar'
import { timeLabel } from '@memomori-app/shade/file/lib/calendar/labels'

export function EventStatus({ occurrence }: { occurrence: Occurrence }) {
  const { status } = occurrence.event
  if (status === 'confirmed') return null
  return (
    <StatusTag tone={status === 'cancelled' ? 'danger' : 'neutral'}>
      {status === 'cancelled' ? 'Cancelled' : 'Not confirmed'}
    </StatusTag>
  )
}

export function EventRow({
  occurrence,
  expanded = false,
}: {
  occurrence: Occurrence
  expanded?: boolean
}) {
  const [opened, setOpened] = useState(false)
  const open = opened || expanded
  const details = useId()
  const { title, status } = occurrence.event
  const expands = hasDetails(occurrence) && !expanded
  const name = (
    <span
      className={clsx(
        'min-w-0 text-sm font-medium text-foreground wrap-anywhere',
        status === 'cancelled' && 'text-muted line-through',
      )}
    >
      {title}
    </span>
  )

  return (
    <li className="grid gap-x-4 gap-y-0.5 border-t border-line py-2.5 first:border-t-0 sm:grid-cols-[10.5rem_minmax(0,1fr)]">
      <Text variant="description" numeric>
        {timeLabel(occurrence)}
      </Text>
      <Stack gap={1}>
        <Flex align="baseline" gap={2}>
          {expands ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={open ? details : undefined}
              onClick={() => setOpened(!opened)}
              className="relative flex min-w-0 flex-1 cursor-pointer items-baseline gap-2 text-left hover:underline hover:underline-offset-4 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-top-3 pointer-coarse:after:-bottom-1"
            >
              {name}
              <EventStatus occurrence={occurrence} />
              <ChevronDown
                size={14}
                aria-hidden
                className={clsx(
                  'ml-auto shrink-0 self-center text-muted transition-transform duration-150',
                  open && 'rotate-180',
                )}
              />
            </button>
          ) : (
            <>
              {name}
              <EventStatus occurrence={occurrence} />
            </>
          )}
        </Flex>
        <EventPlace occurrence={occurrence} />
        {open && (
          <Stack id={details} gap={1}>
            <EventDetails occurrence={occurrence} />
          </Stack>
        )}
      </Stack>
    </li>
  )
}
