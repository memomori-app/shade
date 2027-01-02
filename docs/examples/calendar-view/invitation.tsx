import { CalendarView } from '@memomori-app/shade/file/components/organisms/calendar-view'

const content = `BEGIN:VCALENDAR
METHOD:REQUEST
BEGIN:VEVENT
UID:review
DTSTART;TZID=America/New_York:20270112T090000
DTEND;TZID=America/New_York:20270112T100000
SUMMARY:Kitchen tile review
LOCATION:Room 4
ORGANIZER;CN=Emma Hill:mailto:emma@example.com
DESCRIPTION:We will look at the three samples.
END:VEVENT
END:VCALENDAR`

export default function Invitation() {
  return (
    <div className="mx-auto w-full max-w-lg">
      <CalendarView
        content={content}
        now={Date.UTC(2027, 0, 4)}
        timeZone="Asia/Tokyo"
      />
    </div>
  )
}
