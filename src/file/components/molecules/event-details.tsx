import {
  Globe,
  Link,
  MapPin,
  Repeat,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { TextLink } from '@memomori-app/shade/core/components/atoms/text-link'
import type {
  Guest,
  Occurrence,
} from '@memomori-app/shade/file/lib/calendar/calendar'
import {
  homeLabel,
  longDayLabel,
} from '@memomori-app/shade/file/lib/calendar/labels'
import {
  linkedParts,
  plainText,
} from '@memomori-app/shade/file/lib/calendar/plain-text'

const REPLIES: Record<string, string> = {
  declined: 'declined',
  tentative: 'maybe',
}

function guestName({ name, reply }: Guest): string {
  return REPLIES[reply] ? `${name} (${REPLIES[reply]})` : name
}

export function LinkedText({ text }: { text: string }) {
  return linkedParts(text).map(({ text, href }, index) =>
    href ? (
      <TextLink key={index} href={href} inline newTab>
        {text}
      </TextLink>
    ) : (
      <Fragment key={index}>{text}</Fragment>
    ),
  )
}

export function EventFact({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex gap-2 text-sm text-muted">
      <Icon
        size={14}
        role="img"
        aria-label={label}
        className="mt-[3px] shrink-0"
      />
      <div className="min-w-0 wrap-anywhere">{children}</div>
    </div>
  )
}

export function EventPlace({ occurrence }: { occurrence: Occurrence }) {
  const { location } = occurrence.event
  const home = homeLabel(occurrence)
  return (
    <>
      {home && (
        <EventFact icon={Globe} label="Time there">
          {home}
        </EventFact>
      )}
      {location && (
        <EventFact icon={MapPin} label="Place">
          <LinkedText text={location} />
        </EventFact>
      )}
    </>
  )
}

export function hasDetails({ event }: Occurrence): boolean {
  return Boolean(
    event.description ||
    event.links.length ||
    event.organizer ||
    event.guests.length ||
    event.repeats,
  )
}

export function EventDetails({ occurrence }: { occurrence: Occurrence }) {
  const { description, links, organizer, guests, repeats } = occurrence.event
  const others = guests.filter(({ name }) => name !== organizer)
  return (
    <>
      {repeats && (
        <EventFact icon={Repeat} label="Repeats">
          {repeats.words}
          {repeats.until !== null && `, until ${longDayLabel(repeats.until)}`}
        </EventFact>
      )}
      {links.map((link) => (
        <EventFact key={link} icon={Link} label="Link">
          <TextLink href={link} inline newTab>
            {link}
          </TextLink>
        </EventFact>
      ))}
      {(organizer || others.length > 0) && (
        <EventFact icon={Users} label="People">
          {[organizer && `${organizer} (organizer)`, ...others.map(guestName)]
            .filter(Boolean)
            .join(', ')}
        </EventFact>
      )}
      {description && (
        <p className="pt-1 text-sm whitespace-pre-wrap text-foreground wrap-anywhere">
          <LinkedText text={plainText(description)} />
        </p>
      )}
    </>
  )
}
