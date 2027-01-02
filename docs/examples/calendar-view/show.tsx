import { CalendarView } from '@memomori-app/shade/file/components/organisms/calendar-view'

const content = `BEGIN:VCALENDAR
X-WR-CALNAME:Family
BEGIN:VEVENT
UID:trip
DTSTART;VALUE=DATE:20270104
DTEND;VALUE=DATE:20270108
SUMMARY:Ski trip
LOCATION:Hakuba
DESCRIPTION:Bring gloves and goggles.
END:VEVENT
BEGIN:VEVENT
UID:call
DTSTART;TZID=America/New_York:20270105T190000
DTEND;TZID=America/New_York:20270105T200000
SUMMARY:Call with Emma
END:VEVENT
BEGIN:VEVENT
UID:class
DTSTART;TZID=Asia/Tokyo:20270106T190000
DURATION:PT75M
RRULE:FREQ=WEEKLY;COUNT=4
SUMMARY:Pottery class
LOCATION:Studio 4
END:VEVENT
END:VCALENDAR`

export default function Family() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <CalendarView
        content={content}
        now={Date.UTC(2027, 0, 4)}
        timeZone="Asia/Tokyo"
      />
    </div>
  )
}
