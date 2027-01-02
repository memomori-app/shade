import { DAY_MS } from '@memomori-app/shade/core/utils/format'

export type WrittenTime = { wall: number; dateOnly: boolean; utc: boolean }

/** `Date.UTC` takes the years 0 to 99 for 1900 to 1999, and this does not. */
export const utcDate = (year: number, month: number, day: number) =>
  new Date(0).setUTCFullYear(year, month, day)

const TIME_RE = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/i

export function readTime(value: string): WrittenTime | null {
  const match = TIME_RE.exec(value.trim())
  if (!match) return null
  const [year, month, day, hour, minute, second] = match
    .slice(1, 7)
    .map((part) => Number(part ?? 0)) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ]
  const date = utcDate(year, month - 1, day)
  const ofDay = (hour * 60 + minute) * 60 + second
  if (
    new Date(date).getUTCMonth() !== month - 1 ||
    minute > 59 ||
    second > 60 ||
    ofDay > DAY_MS / 1000
  )
    return null
  return {
    wall: date + ofDay * 1000,
    dateOnly: match[4] === undefined,
    utc: match[7] !== undefined,
  }
}

const MAX_DURATION = 100_000 * DAY_MS
const DURATION_RE =
  /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i

export function readDuration(value: string): number {
  const match = DURATION_RE.exec(value.trim())
  if (!match || match[1] === '-') return 0
  const [weeks, days, hours, minutes, seconds] = match
    .slice(2)
    .map((part) => Number(part ?? 0)) as [
    number,
    number,
    number,
    number,
    number,
  ]
  return Math.min(
    MAX_DURATION,
    ((((weeks * 7 + days) * 24 + hours) * 60 + minutes) * 60 + seconds) * 1000,
  )
}
