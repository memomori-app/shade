import { describe, expect, test } from 'vitest'
import {
  parseCalendar,
  type Calendar,
  type Occurrence,
} from '@memomori-app/shade/file/lib/calendar/calendar'
import { ics, vevent } from '@memomori-app/shade/file/test-fixtures/calendar'

const NOW = Date.UTC(2027, 0, 4, 3)

function read(text: string, timeZone = 'Asia/Tokyo', now = NOW): Calendar {
  const calendar = parseCalendar(text, { now, timeZone })
  if (!calendar.ok) throw new Error(calendar.error)
  return calendar
}

const written = (wall: number) =>
  new Date(wall).toISOString().replace(/[-:]|\.\d+Z/g, '')
const clock = (wall: number) => new Date(wall).toISOString().slice(0, 16)
const all = ({ past, upcoming }: Calendar) => [...past, ...upcoming]
const starts = (calendar: Calendar) =>
  all(calendar).map(({ start }) => clock(start))
const only = (calendar: Calendar) => all(calendar)[0] as Occurrence

const TOKYO_NEW_YORK = vevent(
  'UID:a',
  'SUMMARY:Call',
  'DTSTART;TZID=America/New_York:20270104T200000',
  'DTEND;TZID=America/New_York:20270104T210000',
)

const OUTLOOK_ZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:Customized Time Zone',
  'BEGIN:STANDARD',
  'DTSTART:16010101T030000',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'RRULE:FREQ=YEARLY;INTERVAL=1;BYDAY=-1SU;BYMONTH=10',
  'END:STANDARD',
  'BEGIN:DAYLIGHT',
  'DTSTART:16010101T020000',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'RRULE:FREQ=YEARLY;INTERVAL=1;BYDAY=-1SU;BYMONTH=3',
  'END:DAYLIGHT',
  'END:VTIMEZONE',
]

describe('time zones', () => {
  test('a time shows on the reader’s clock, with the event’s own beside it', () => {
    const event = only(read(ics(TOKYO_NEW_YORK)))
    expect(clock(event.start)).toBe('2027-01-05T10:00')
    expect(clock(event.end)).toBe('2027-01-05T11:00')
    expect(event.home).toMatchObject({ zone: 'New York', endZone: 'New York' })
    expect(clock(event.home!.start)).toBe('2027-01-04T20:00')
  })

  test('a zone with the same clock as the reader is not named', () => {
    expect(only(read(ics(TOKYO_NEW_YORK), 'America/Toronto')).home).toBeNull()
  })

  test('a UTC time names no zone', () => {
    const event = only(
      read(ics(vevent('UID:a', 'DTSTART:20270104T000000Z', 'DURATION:PT90M'))),
    )
    expect(clock(event.start)).toBe('2027-01-04T09:00')
    expect(clock(event.end)).toBe('2027-01-04T10:30')
    expect(event.home).toBeNull()
  })

  test('a time without a zone is the same on every clock', () => {
    const text = ics(vevent('UID:a', 'DTSTART:20270104T070000'))
    for (const zone of ['Asia/Tokyo', 'America/New_York'])
      expect(starts(read(text, zone))).toEqual(['2027-01-04T07:00'])
  })

  test('a zone that the file describes follows its daylight saving', () => {
    const text = ics(
      ...OUTLOOK_ZONE,
      vevent('UID:a', 'DTSTART;TZID=Customized Time Zone:20270104T120000'),
      vevent('UID:b', 'DTSTART;TZID=Customized Time Zone:20270704T120000'),
    )
    expect(starts(read(text, 'UTC'))).toEqual([
      '2027-01-04T11:00',
      '2027-07-04T10:00',
    ])
  })

  test('a weekly event keeps its hour when daylight saving starts', () => {
    const text = ics(
      vevent(
        'UID:a',
        'DTSTART;TZID=Europe/Berlin:20270322T090000',
        'RRULE:FREQ=WEEKLY;COUNT=2',
      ),
    )
    expect(starts(read(text, 'UTC'))).toEqual([
      '2027-03-22T08:00',
      '2027-03-29T07:00',
    ])
  })

  test('a zone nobody knows is shown by name, with its time as written', () => {
    const event = only(
      read(ics(vevent('UID:a', 'DTSTART;TZID=Mars Time:20270104T070000'))),
    )
    expect(clock(event.start)).toBe('2027-01-04T07:00')
    expect(event.home).toMatchObject({
      zone: 'Mars Time',
      unknown: 'Mars Time',
    })
  })

  test('a zone nobody knows at the end of an event is named too', () => {
    const event = only(
      read(
        ics(
          vevent(
            'UID:a',
            'DTSTART;TZID=Asia/Tokyo:20270104T070000',
            'DTEND;TZID=Mars Time:20270104T080000',
          ),
        ),
      ),
    )
    expect(event.home).toMatchObject({ zone: 'Tokyo', unknown: 'Mars Time' })
  })

  test('the city at the end of a longer zone name is found', () => {
    const at = (zone: string) =>
      starts(
        read(
          ics(vevent('UID:a', `DTSTART;TZID=${zone}:20270104T070000`)),
          'UTC',
        ),
      )
    expect(at('/example.org/20050126_1/America/Port-au-Prince')).toEqual([
      '2027-01-04T12:00',
    ])
    expect(at('/example.org/20050126_1/Etc/GMT+5')).toEqual([
      '2027-01-04T12:00',
    ])
  })

  test('a zone written with every change since long ago uses the last ones', () => {
    const changes = Array.from({ length: 128 }, (_, index) => 1900 + index)
    const text = ics(
      'BEGIN:VTIMEZONE',
      'TZID:Written',
      'BEGIN:STANDARD',
      'DTSTART:19000101T000000',
      'TZOFFSETTO:+0100',
      `RDATE:${changes.map((year) => `${year}1031T030000`).join(',')}`,
      'END:STANDARD',
      'BEGIN:DAYLIGHT',
      'DTSTART:19000101T000000',
      'TZOFFSETTO:+0200',
      'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
      'END:DAYLIGHT',
      'END:VTIMEZONE',
      vevent('UID:a', 'DTSTART;TZID=Written:20270104T120000'),
    )
    expect(starts(read(text, 'UTC'))).toEqual(['2027-01-04T11:00'])
  })

  test('a flight ends on the clock of the place it lands', () => {
    const event = only(
      read(
        ics(
          vevent(
            'UID:a',
            'DTSTART;TZID=Asia/Tokyo:20270110T170000',
            'DTEND;TZID=America/Los_Angeles:20270110T100000',
          ),
        ),
      ),
    )
    expect(clock(event.end)).toBe('2027-01-11T03:00')
    expect(event.home).toMatchObject({ zone: 'Tokyo', endZone: 'Los Angeles' })
    expect(clock(event.home!.end)).toBe('2027-01-10T10:00')
  })
})

describe('whole days', () => {
  test('a day stays the same day in every zone', () => {
    const text = ics(vevent('UID:a', 'DTSTART;VALUE=DATE:20270105'))
    for (const zone of ['Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
      const event = only(read(text, zone))
      expect(event.allDay).toBe(true)
      expect([clock(event.start), clock(event.end)]).toEqual([
        '2027-01-05T00:00',
        '2027-01-06T00:00',
      ])
    }
  })

  test('a trip that started last week is still upcoming', () => {
    const { past, upcoming } = read(
      ics(
        vevent(
          'UID:a',
          'DTSTART;VALUE=DATE:20261230',
          'DTEND;VALUE=DATE:20270105',
        ),
        vevent('UID:b', 'DTSTART;VALUE=DATE:20270103'),
      ),
    )
    expect(upcoming.map(({ start }) => clock(start))).toEqual([
      '2026-12-30T00:00',
    ])
    expect(past).toHaveLength(1)
  })
})

describe('repeating events', () => {
  const weekly = [
    'UID:a',
    'SUMMARY:Class',
    'DTSTART;TZID=America/New_York:20270104T190000',
    'RRULE:FREQ=WEEKLY;COUNT=5',
  ]

  test('dates that the file leaves out are gone, written in any zone', () => {
    const text = ics(
      vevent(
        ...weekly,
        'EXDATE;TZID=America/New_York:20270111T190000',
        'EXDATE:20270119T000000Z',
        'EXDATE;VALUE=DATE:20270125',
      ),
    )
    expect(starts(read(text, 'America/New_York'))).toEqual([
      '2027-01-04T19:00',
      '2027-02-01T19:00',
    ])
  })

  test('a moved date replaces the one it was', () => {
    const calendar = read(
      ics(
        vevent(...weekly),
        vevent(
          'UID:a',
          'SUMMARY:Class in the park',
          'RECURRENCE-ID:20270112T000000Z',
          'DTSTART;TZID=America/New_York:20270113T120000',
        ),
      ),
      'America/New_York',
    )
    expect(
      all(calendar).map(({ start, event }) => [clock(start), event.title]),
    ).toEqual([
      ['2027-01-04T19:00', 'Class'],
      ['2027-01-13T12:00', 'Class in the park'],
      ['2027-01-18T19:00', 'Class'],
      ['2027-01-25T19:00', 'Class'],
      ['2027-02-01T19:00', 'Class'],
    ])
    expect(calendar.oneEvent).toBe(true)
  })

  test('a date can be cancelled on its own', () => {
    const calendar = read(
      ics(
        vevent(...weekly),
        vevent(
          'UID:a',
          'STATUS:CANCELLED',
          'RECURRENCE-ID;TZID=America/New_York:20270111T190000',
          'DTSTART;TZID=America/New_York:20270111T190000',
        ),
      ),
    )
    expect(all(calendar).map(({ event }) => event.status)).toEqual([
      'confirmed',
      'cancelled',
      'confirmed',
      'confirmed',
      'confirmed',
    ])
  })

  test('the last day counts, in the zone of the event', () => {
    const text = ics(
      vevent(
        'UID:a',
        'DTSTART;TZID=America/New_York:20270104T190000',
        'RRULE:FREQ=DAILY;UNTIL=20270107T000000Z',
      ),
    )
    const calendar = read(text, 'America/New_York')
    expect(starts(calendar)).toEqual([
      '2027-01-04T19:00',
      '2027-01-05T19:00',
      '2027-01-06T19:00',
    ])
    expect(only(calendar).event.repeats?.until).toBe(Date.UTC(2027, 0, 6))
  })

  test('a daily event from years ago shows the dates around today', () => {
    const calendar = read(
      ics(vevent('UID:a', 'DTSTART:20050101T000000Z', 'RRULE:FREQ=DAILY')),
    )
    expect(calendar.past).toHaveLength(400)
    expect(clock(calendar.past.at(-1)!.start)).toBe('2027-01-03T09:00')
    expect(clock(calendar.upcoming[0]!.start)).toBe('2027-01-04T09:00')
    expect(calendar.cutBefore).toBe(true)
    expect(calendar.cutAfter).toBe(true)
  })

  test('a course that ended long ago shows every date', () => {
    const calendar = read(
      ics(
        vevent(
          'UID:a',
          'DTSTART;VALUE=DATE:20150105',
          'RRULE:FREQ=WEEKLY;COUNT=12',
        ),
      ),
    )
    expect(calendar.past).toHaveLength(12)
    expect(calendar).toMatchObject({ cutBefore: false, cutAfter: false })
  })

  const repeated = (rule: string, start = '20270104T090000', now = NOW) =>
    starts(
      read(
        ics(vevent('UID:a', `DTSTART:${start}`, `RRULE:${rule}`)),
        'Asia/Tokyo',
        now,
      ),
    )

  test.each([
    ['BYMONTHDAY=', 'FREQ=MONTHLY;COUNT=2;BYMONTHDAY=', '2027-02-04T09:00'],
    ['BYHOUR=', 'FREQ=DAILY;COUNT=2;BYHOUR=;BYMINUTE=', '2027-01-05T09:00'],
    ['BYSETPOS=0', 'FREQ=DAILY;COUNT=2;BYSETPOS=0', '2027-01-05T09:00'],
  ])('%s without a value changes nothing', (_, rule, second) => {
    expect(repeated(rule)).toEqual(['2027-01-04T09:00', second])
  })

  test('an event repeats by the hour and by the minute', () => {
    expect(repeated('FREQ=HOURLY;INTERVAL=8;COUNT=4')).toEqual([
      '2027-01-04T09:00',
      '2027-01-04T17:00',
      '2027-01-05T01:00',
      '2027-01-05T09:00',
    ])
    expect(repeated('FREQ=HOURLY;BYHOUR=9,10;BYMINUTE=0,30;COUNT=5')).toEqual([
      '2027-01-04T09:00',
      '2027-01-04T09:30',
      '2027-01-04T10:00',
      '2027-01-04T10:30',
      '2027-01-05T09:00',
    ])
    expect(
      repeated('FREQ=MINUTELY;INTERVAL=45;BYDAY=MO;UNTIL=20270104T110000'),
    ).toEqual(['2027-01-04T09:00', '2027-01-04T09:45', '2027-01-04T10:30'])
  })

  test('an event of whole days stays on whole days, whatever its rule says', () => {
    const calendar = read(
      ics(
        vevent(
          'UID:a',
          'DTSTART;VALUE=DATE:20270104',
          'RRULE:FREQ=HOURLY;COUNT=30',
        ),
      ),
    )
    expect(starts(calendar)).toEqual(['2027-01-04T00:00', '2027-01-05T00:00'])
  })

  test('an event of every second opens, and says that dates are left out', () => {
    const calendar = read(
      ics(vevent('UID:a', 'DTSTART:20200101T000000', 'RRULE:FREQ=SECONDLY')),
    )
    expect(calendar).toMatchObject({ cutBefore: true, cutAfter: true })
  })

  test('only the newest version of an event shows', () => {
    const calendar = read(
      ics(
        vevent('UID:a', 'SEQUENCE:2', 'DTSTART:20270106T090000'),
        vevent('UID:a', 'SEQUENCE:1', 'DTSTART:20270105T090000'),
      ),
    )
    expect(starts(calendar)).toEqual(['2027-01-06T09:00'])
  })

  test('a year before 100 is not taken for 1900', () => {
    expect(
      repeated('FREQ=YEARLY;COUNT=2', '00500704T090000', Date.UTC(1950, 0)),
    ).toEqual(['0050-07-04T09:00', '0051-07-04T09:00'])
  })

  test('a day the month lacks is skipped', () => {
    const text = ics(
      vevent(
        'UID:a',
        'DTSTART;VALUE=DATE:20270131',
        'RRULE:FREQ=MONTHLY;COUNT=3',
      ),
    )
    expect(starts(read(text))).toEqual([
      '2027-01-31T00:00',
      '2027-03-31T00:00',
      '2027-05-31T00:00',
    ])
  })

  test('a rule that matches no day ends', () => {
    const text = ics(
      vevent(
        'UID:a',
        'DTSTART:20270104T090000',
        'RRULE:FREQ=DAILY;BYMONTH=2;BYMONTHDAY=30',
      ),
    )
    expect(starts(read(text))).toEqual(['2027-01-04T09:00'])
  })

  test.each([
    'FREQ=DAILY;INTERVAL=0.5',
    'FREQ=MINUTELY;COUNT=1e9',
    'FREQ=WEEKLY;INTERVAL=1e17',
    `FREQ=YEARLY;BYHOUR=${'9,'.repeat(3000)}9;BYMINUTE=${'0,'.repeat(3000)}0`,
  ])('%.40s does not freeze the page', (rule) => {
    const text = ics(
      vevent('UID:a', 'DTSTART:20270104T090000', `RRULE:${rule}`),
    )
    expect(starts(read(text))[0]).toBe('2027-01-04T09:00')
  })

  test('a file full of rules that match no day still opens', () => {
    const calendar = read(
      ics(
        ...Array.from({ length: 300 }, (_, index) =>
          vevent(
            `UID:${index}`,
            'DTSTART:00010101T000000',
            'RRULE:FREQ=DAILY;BYMONTHDAY=-31;BYMONTH=4',
          ),
        ),
      ),
    )
    expect(all(calendar)).toHaveLength(300)
    expect(calendar.cutAfter).toBe(true)
  })

  test('an event with endless dates of its own shows the first ones', () => {
    const dates = Array.from({ length: 100_000 }, (_, index) =>
      written(Date.UTC(1990, 0, 1) + index * 3_600_000),
    )
    const calendar = read(
      ics(
        vevent('UID:a', 'DTSTART:20270104T090000', `RDATE:${dates.join(',')}`),
      ),
    )
    expect(all(calendar).length).toBeGreaterThan(10_000)
    expect(all(calendar).length).toBeLessThan(100_000)
    expect(calendar.cutAfter).toBe(true)
  })

  test('a thousand birthdays all show this year', () => {
    const calendar = read(
      ics(
        ...Array.from({ length: 1000 }, (_, index) =>
          vevent(
            `UID:${index}`,
            'DTSTART;VALUE=DATE:19600704',
            'RRULE:FREQ=YEARLY',
          ),
        ),
      ),
    )
    expect(calendar.upcoming).toHaveLength(1000)
  })

  test('changes to one day of many series with the same name stay quick', () => {
    const calendar = read(
      ics(
        ...Array.from({ length: 20_000 }, () =>
          vevent('UID:a', 'DTSTART:20270104T090000'),
        ),
        ...Array.from({ length: 20_000 }, (_, index) =>
          vevent(
            'UID:a',
            'DTSTART:20270105T090000',
            `RECURRENCE-ID:${written(Date.UTC(2030, 0, 1) + index * 60_000)}`,
          ),
        ),
      ),
    )
    expect(all(calendar)).toHaveLength(40_000)
  })

  test.each([
    [
      'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE,FR',
      'Every 2 weeks on Monday, Wednesday, and Friday',
    ],
    ['FREQ=MONTHLY;BYDAY=-1FR', 'Every month on the last Friday'],
    ['FREQ=MONTHLY;BYDAY=MO,TU;BYSETPOS=1', 'Every month'],
    ['FREQ=DAILY;COUNT=10', 'Every day, 10 times'],
    ['FREQ=YEARLY', 'Every year'],
  ])('%s reads as “%s”', (rule, words) => {
    const text = ics(
      vevent('UID:a', 'DTSTART:20270104T090000', `RRULE:${rule}`),
    )
    expect(only(read(text)).event.repeats?.words).toBe(words)
  })
})

describe('what a file holds', () => {
  test('long lines, commas and quotes read as written', () => {
    const text = ics(
      'X-WR-CALNAME:Home\\, sweet home',
      vevent(
        'UID:a',
        'DTSTART:20270104T090000',
        'SUMMARY:Dinner\\, with Ay',
        ' a; at 7',
        'DESCRIPTION:One\\nTwo \\\\n',
        'ORGANIZER;CN="Sato: Ken, Dr.":mailto:ken@example.com',
        'ATTENDEE;PARTSTAT=DECLINED;X-NOTE="a;b":mailto:aya@example.com',
        'ATTENDEE;CUTYPE=ROOM;CN=Room 4:mailto:room@example.com',
        'URL:javascript:alert(1)',
        'X-GOOGLE-CONFERENCE:https://meet.example.com/abc',
      ),
    )
    const calendar = read(text)
    expect(calendar.name).toBe('Home, sweet home')
    expect(only(calendar).event).toMatchObject({
      title: 'Dinner, with Aya; at 7',
      description: 'One\nTwo \\n',
      organizer: 'Sato: Ken, Dr.',
      guests: [{ name: 'aya@example.com', reply: 'declined' }],
      links: ['https://meet.example.com/abc'],
    })
  })

  test('the alarm of an event keeps its words to itself', () => {
    const text = ics(
      vevent(
        'UID:a',
        'DTSTART:20270104T090000',
        'SUMMARY:Dentist',
        'BEGIN:VALARM',
        'DESCRIPTION:Reminder',
        'END:VALARM',
      ),
    )
    expect(only(read(text)).event).toMatchObject({
      title: 'Dentist',
      description: '',
    })
  })

  test('a file that cancels events shows them all as cancelled', () => {
    const text = ics('METHOD:CANCEL', TOKYO_NEW_YORK)
    expect(only(read(text)).event.status).toBe('cancelled')
  })
})

describe('broken files', () => {
  test.each([
    ['', 'This calendar is empty.', true],
    ['<html></html>', 'This file isn’t a calendar.', false],
    [ics(), 'This calendar has no events.', true],
    [
      ics(vevent('SUMMARY:No date')),
      'The events in this calendar can’t be read.',
      false,
    ],
  ])('%j says what is wrong', (text, error, empty) => {
    expect(parseCalendar(text)).toEqual({ ok: false, error, empty })
  })

  test('one bad event leaves the others, and is counted', () => {
    const calendar = read(
      ics(vevent('UID:b', 'DTSTART:20271399'), TOKYO_NEW_YORK),
    )
    expect(all(calendar)).toHaveLength(1)
    expect(calendar.unreadable).toBe(1)
  })

  test('a file that stops in the middle shows what it has', () => {
    const text = ics(TOKYO_NEW_YORK, vevent('UID:b', 'DTSTART:20270105T090000'))
    expect(
      starts(read(text.slice(0, text.lastIndexOf('END:VEVENT')))),
    ).toHaveLength(2)
  })

  test('a description with a bare line break stays in one piece', () => {
    const text = ics(
      vevent(
        'UID:a',
        'DTSTART:20270104T090000',
        'DESCRIPTION:One',
        'two words',
      ),
    )
    expect(only(read(text)).event.description).toBe('One\ntwo words')
  })
})
