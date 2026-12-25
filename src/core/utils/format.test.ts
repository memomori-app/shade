import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  formatDate,
  formatDateIso,
  formatSize,
  plural,
} from '@memomori-app/shade/core/utils/format'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000

// 2026-06-15T12:00:00Z — mid-year so "same year" and "last year" both have
// room on either side of the boundary.
const NOW = Date.UTC(2026, 5, 15, 12, 0, 0)

function at(now: number) {
  vi.useFakeTimers()
  vi.setSystemTime(now)
}

afterEach(() => {
  vi.useRealTimers()
})

describe('formatSize', () => {
  test('uses whole numbers for B and KB, up to two decimals from MB up', () => {
    expect(formatSize(0)).toBe('0 B')
    expect(formatSize(1)).toBe('1 B')
    expect(formatSize(999)).toBe('999 B')
    expect(formatSize(1000)).toBe('1 KB')
    expect(formatSize(1500)).toBe('2 KB')
    expect(formatSize(1_000_000)).toBe('1 MB')
    expect(formatSize(1_500_000)).toBe('1.5 MB')
    expect(formatSize(2_250_000_000)).toBe('2.25 GB')
    expect(formatSize(1e12)).toBe('1 TB')
  })

  test('counts in powers of 1000, so the limits read as the docs state them', () => {
    expect(formatSize(64_000_000)).toBe('64 MB')
    expect(formatSize(500_000_000)).toBe('500 MB')
    expect(formatSize(2_000_000_000)).toBe('2 GB')
    expect(formatSize(50_000_000_000)).toBe('50 GB')
  })

  test('1050 GB reads as 1.05 TB, not a rounded-up 1.1 TB', () => {
    expect(formatSize(1_050_000_000_000)).toBe('1.05 TB')
  })

  test('picks the unit from the magnitude, not from rounding', () => {
    expect(formatSize(999_999)).toBe('1000 KB')
    expect(formatSize(999_999_999)).toBe('1000 MB')
  })
})

describe('plural', () => {
  test('singularises only at exactly one', () => {
    expect(plural(0, 'session')).toBe('0 sessions')
    expect(plural(1, 'session')).toBe('1 session')
    expect(plural(2, 'session')).toBe('2 sessions')
  })

  test('pluralises the last word of a phrase', () => {
    expect(plural(1, 'active session')).toBe('1 active session')
    expect(plural(3, 'active session')).toBe('3 active sessions')
  })
})

describe('formatDate', () => {
  test('uses relative buckets that switch at the unit boundary', () => {
    at(NOW)
    expect(formatDate(NOW)).toBe('Just now')
    expect(formatDate(NOW - 59_000)).toBe('Just now')
    expect(formatDate(NOW - MINUTE)).toBe('1m ago')
    expect(formatDate(NOW - 59 * MINUTE)).toBe('59m ago')
    expect(formatDate(NOW - HOUR)).toBe('1h ago')
    expect(formatDate(NOW - 23 * HOUR)).toBe('23h ago')
    expect(formatDate(NOW - DAY)).toBe('1d ago')
    expect(formatDate(NOW - 6 * DAY)).toBe('6d ago')
  })

  test('falls back to a calendar date from a week out', () => {
    at(NOW)
    const out = formatDate(NOW - 7 * DAY)
    expect(out).not.toMatch(/ago|Just now/)
    // same calendar year, so the year is left off
    expect(out).not.toContain('2026')
  })

  test('adds the year once the date is in another year', () => {
    at(NOW)
    const out = formatDate(Date.UTC(2025, 10, 3, 12, 0, 0))
    expect(out).toContain('2025')
  })

  test('future timestamps read as Just now rather than negative ages', () => {
    at(NOW)
    expect(formatDate(NOW + HOUR)).toBe('Just now')
  })

  test('builds one Intl.DateTimeFormat per options and reuses it', () => {
    at(NOW)
    formatDate(NOW - 30 * DAY)
    formatDate(Date.UTC(2025, 10, 3, 12, 0, 0))
    const ctor = vi.spyOn(Intl, 'DateTimeFormat')
    formatDate(NOW - 30 * DAY)
    formatDate(Date.UTC(2025, 10, 3, 12, 0, 0))
    expect(ctor).not.toHaveBeenCalled()
    ctor.mockRestore()
  })
})

describe('formatDateIso', () => {
  test('renders slash-separated dates', () => {
    expect(formatDateIso('2024-01-05T12:00:00Z')).toBe('2024/01/05')
  })

  test('names the day in the local time zone, not in UTC', () => {
    const justAfterMidnight = new Date(2024, 0, 5, 0, 30).toISOString()
    const justBeforeMidnight = new Date(2024, 0, 5, 23, 30).toISOString()

    expect(formatDateIso(justAfterMidnight)).toBe('2024/01/05')
    expect(formatDateIso(justBeforeMidnight)).toBe('2024/01/05')
  })

  test('renders Never for a missing timestamp', () => {
    expect(formatDateIso(null)).toBe('Never')
    expect(formatDateIso('')).toBe('Never')
  })
})
