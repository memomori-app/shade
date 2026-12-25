export type DateParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
  hasTime: boolean
}

const NUMBER_RE = /^[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE]([-+]?[0-9]+))?$/
const DATE_RE =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$/
const encoder = new TextEncoder()

export function parseNumber(written: string): string | null {
  if (encoder.encode(written).length > 64) return null
  const match = NUMBER_RE.exec(written)
  if (!match) return null
  if (match[4] && Math.abs(Number(match[4])) > 300) return null
  return written
}

export function parseDate(
  written: string,
): { date: string; at: string | null; parts: DateParts } | null {
  const match = DATE_RE.exec(written)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1) return null
  const probe = new Date(Date.UTC(2000, month - 1, day))
  probe.setUTCFullYear(year)
  if (probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day)
    return null
  const date = `${match[1]}-${match[2]}-${match[3]}`
  if (!match[4]) {
    if (match[7]) return null
    return {
      date,
      at: null,
      parts: {
        year,
        month,
        day,
        hour: 0,
        minute: 0,
        second: 0,
        hasTime: false,
      },
    }
  }
  const hour = Number(match[4])
  const minute = Number(match[5])
  const second = match[6] ? Number(match[6]) : 0
  if (hour > 23 || minute > 59 || second > 59) return null
  return {
    date,
    at: `${date}T${match[4]}:${match[5]}:${match[6] ?? '00'}`,
    parts: { year, month, day, hour, minute, second, hasTime: true },
  }
}
