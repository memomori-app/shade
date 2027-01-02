import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { CalendarView } from '@memomori-app/shade/file/components/organisms/calendar-view'
import { ics, vevent } from '@memomori-app/shade/file/test-fixtures/calendar'

function show(content: string, pageSize?: number, printed?: boolean) {
  return render(
    <CalendarView
      content={content}
      pageSize={pageSize}
      printed={printed}
      now={Date.UTC(2027, 0, 4)}
      timeZone="Asia/Tokyo"
    />,
  )
}

const day = (title: string, date: string, ...lines: string[]) =>
  vevent(
    `UID:${title}`,
    `SUMMARY:${title}`,
    `DTSTART;VALUE=DATE:${date}`,
    ...lines,
  )
const button = (name: string) => screen.getByRole('button', { name })

test('the list starts at today, and older events come a page at a time', () => {
  show(
    ics(
      day('Oldest', '20260101'),
      day('Older', '20260201'),
      day('Old', '20260301'),
      day('Now', '20270104'),
    ),
    2,
  )
  expect(screen.getByText('Now')).toBeTruthy()
  expect(screen.queryByText('Old')).toBeNull()

  fireEvent.click(button('Show earlier events'))
  expect(screen.getByText('Older')).toBeTruthy()
  expect(screen.queryByText('Oldest')).toBeNull()

  fireEvent.click(button('Show more earlier events'))
  expect(screen.getByText('Oldest')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})

test('a calendar that is over shows its last events', () => {
  show(ics(day('First', '20190101'), day('Last', '20190201')))
  expect(screen.getByText('Last')).toBeTruthy()
  expect(screen.getByText('No upcoming events.')).toBeTruthy()
})

test('notes written as HTML show as text, and only web links can be clicked', () => {
  const { container } = show(
    ics(
      day(
        'Review',
        '20270105',
        'DESCRIPTION:<p>Bring <b>two</b></p><img src=x onerror=alert(1)><a href="https://example.com/a">Photos</a> <a href="javascript:alert(1)">Trap</a>',
      ),
    ),
  )
  expect(container.textContent).toContain('Bring two')
  expect(container.querySelector('img')).toBeNull()
  expect([...container.querySelectorAll('a')].map((link) => link.href)).toEqual(
    ['https://example.com/a'],
  )
})

test('a bad event is counted while the others show', () => {
  show(ics(day('Good', '20270105'), day('Bad', '20271345')))
  expect(screen.getByRole('alert').textContent).toBe('1 event can’t be read.')
  expect(screen.getByText('Good')).toBeTruthy()
})

const headings = () =>
  screen.getAllByRole('heading').map(({ textContent }) => textContent)

test('events of today that are over share one heading with the rest of the day', () => {
  render(
    <CalendarView
      content={ics(
        vevent('UID:a', 'SUMMARY:Breakfast', 'DTSTART:20270103T220000Z'),
        vevent('UID:b', 'SUMMARY:Dinner', 'DTSTART:20270104T100000Z'),
        day('Yesterday', '20270103'),
      )}
      now={Date.UTC(2027, 0, 4, 3)}
      timeZone="Asia/Tokyo"
    />,
  )
  fireEvent.click(button('Show earlier events'))
  expect(headings()).toHaveLength(2)
})

test('the dates of one repeating event stay in order once earlier ones show', () => {
  show(
    ics(
      day('Class', '20261228', 'RRULE:FREQ=WEEKLY;COUNT=3', 'DESCRIPTION:Gym'),
    ),
  )
  fireEvent.click(button('Show earlier events'))
  const rows = screen.getAllByText('Class').map((title) => title.localName)
  expect(rows).toEqual(['span', 'h2', 'span'])
})

test('an event stays open when earlier ones of its day appear above it', () => {
  show(
    ics(
      ...[1, 2, 3].map((hour) =>
        vevent(
          `UID:${hour}`,
          `SUMMARY:At ${hour}`,
          `DTSTART:20270101T0${hour}0000`,
          `DESCRIPTION:Notes ${hour}`,
        ),
      ),
    ),
    1,
  )
  fireEvent.click(button('At 3'))
  fireEvent.click(button('Show more earlier events'))
  expect(screen.getByText('Notes 3')).toBeTruthy()
  expect(screen.queryByText('Notes 2')).toBeNull()
})

test('a calendar whose last coming event is edited into the past still shows it', () => {
  const view = (date: string) => (
    <CalendarView
      content={ics(day('Trip', date), day('Old', '20200101'))}
      now={Date.UTC(2027, 0, 4)}
      timeZone="Asia/Tokyo"
    />
  )
  const { rerender } = render(view('20270110'))
  rerender(view('20260110'))
  expect(screen.getByText('Trip')).toBeTruthy()
})

test('on paper, where nothing can be opened, details show and hidden events are counted', () => {
  show(
    ics(
      day('Old', '20260301'),
      day('Plan', '20270105', 'DESCRIPTION:Bring two', 'ORGANIZER;CN=Mia:x'),
      day('Later', '20270106'),
    ),
    1,
    true,
  )

  expect(screen.getByText('Bring two')).toBeTruthy()
  expect(screen.getByText('Mia (organizer)')).toBeTruthy()
  expect(screen.getByText('1 earlier event not shown.')).toBeTruthy()
  expect(screen.getByText('1 later event not shown.')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})
