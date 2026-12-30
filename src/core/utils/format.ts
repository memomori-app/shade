export function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  let value = bytes
  while (value >= 1000 && i < units.length - 1) {
    value /= 1000
    i++
  }
  return `${Number(value.toFixed(i > 1 ? 2 : 0))} ${units[i]}`
}

export function plural(count: number, word: string): string {
  return `${count.toLocaleString()} ${count === 1 ? word : `${word}s`}`
}

export function formatItemCount(count: number): string {
  return plural(count, 'item')
}

const MINUTE_MS = 60_000
const HOUR_MS = 3_600_000
export const DAY_MS = 86_400_000

// Intl.DateTimeFormat is kept per options: one per call cost ~46ms per 300 rows.
const formatterCache = new Map<string, Intl.DateTimeFormat>()

function dateFormatter(
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = JSON.stringify(options)
  const cached = formatterCache.get(key)
  if (cached) return cached
  const formatter = new Intl.DateTimeFormat(undefined, options)
  formatterCache.set(key, formatter)
  return formatter
}

const SHORT_DATE = { month: 'short', day: 'numeric' } as const
const SHORT_DATE_WITH_YEAR = {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
} as const
const DATE_TIME = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
} as const
const LONG_DATE = { year: 'numeric', month: 'long', day: 'numeric' } as const

export function formatDate(ts: number): string {
  const now = new Date()
  const d = new Date(ts)
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / MINUTE_MS)
  const diffHours = Math.floor(diffMs / HOUR_MS)
  const diffDays = Math.floor(diffMs / DAY_MS)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  if (d.getFullYear() === now.getFullYear()) {
    return dateFormatter(SHORT_DATE).format(d)
  }
  return dateFormatter(SHORT_DATE_WITH_YEAR).format(d)
}

export function formatDateTime(ts: number): string {
  return dateFormatter(DATE_TIME).format(new Date(ts))
}

const TIME = { hour: '2-digit', minute: '2-digit' } as const
const TIME_WITH_SECONDS = { ...TIME, second: '2-digit' } as const
const TIMESTAMP = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
} as const
const DAY = { weekday: 'short', month: 'short', day: 'numeric' } as const
const WEEKDAY = { weekday: 'short' } as const
const DAY_WITH_YEAR = { ...DAY, year: 'numeric' } as const

export function formatTime(ts: number): string {
  return dateFormatter(TIME).format(new Date(ts))
}

export function formatTimeWithSeconds(ts: number): string {
  return dateFormatter(TIME_WITH_SECONDS).format(new Date(ts))
}

export function formatTimestamp(ts: number): string {
  return dateFormatter(TIMESTAMP).format(new Date(ts))
}

export function startOfDay(ts: number): number {
  const day = new Date(ts)
  day.setHours(0, 0, 0, 0)
  return day.getTime()
}

export function formatDay(ts: number): string {
  const today = new Date(startOfDay(Date.now()))
  const day = startOfDay(ts)
  if (day === today.getTime()) return 'Today'
  today.setDate(today.getDate() - 1)
  if (day === today.getTime()) return 'Yesterday'
  const sameYear = new Date(ts).getFullYear() === today.getFullYear()
  return dateFormatter(sameYear ? DAY : DAY_WITH_YEAR).format(new Date(ts))
}

export function formatWeekday(ts: number): string {
  return dateFormatter(WEEKDAY).format(new Date(ts))
}

export function formatWeekdayDate(ts: number): string {
  return dateFormatter(DAY).format(new Date(ts))
}

export function formatLongDate(iso: string): string {
  return dateFormatter(LONG_DATE).format(new Date(iso))
}

const MEDIUM_DATE_TIME = {
  ...SHORT_DATE_WITH_YEAR,
  hour: 'numeric',
  minute: '2-digit',
} as const

export function formatMediumDateTime(iso: string): string {
  return dateFormatter(MEDIUM_DATE_TIME).format(new Date(iso))
}

export function formatShortDate(iso: string): string {
  return dateFormatter(SHORT_DATE_WITH_YEAR).format(new Date(iso))
}

export function formatDateIso(iso: string | null): string {
  if (!iso) return 'Never'
  const date = new Date(iso)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}/${month}/${day}`
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  if (total < 60) return `${total}s`
  const minutes = Math.floor(total / 60)
  if (minutes < 60) return `${minutes}m ${total % 60}s`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${minutes % 60}m`
}
