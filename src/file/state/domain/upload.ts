import { plural } from '@memomori-app/shade/core/utils/format'

export type UploadStatus = 'uploading' | 'completed' | 'failed'

export type UploadEntry = {
  id: number
  fileName: string
  size: number
  loaded: number
  status: UploadStatus
  error: string | null
}

export type UploadSummary = {
  total: number
  finished: number
  failed: number
  bytesTotal: number
  bytesLoaded: number
  allDone: boolean
  startedAt: number | null
  halted: string | null
}

export type RowUpload = { percent: number; count?: number }

export function uploadPercent(loaded: number, size: number): number {
  return size === 0 ? 0 : Math.min(100, Math.floor((loaded * 100) / size))
}

export function uploadText({ percent, count }: RowUpload): string {
  const subject = count === undefined ? '' : ` ${plural(count, 'file')}`
  return `Uploading${subject} · ${percent}%`
}

export function uploadsIn(
  entries: readonly UploadEntry[],
  directory: string,
): Map<string, RowUpload> {
  const prefix = directory ? `${directory}/` : ''
  const sums = new Map<
    string,
    { loaded: number; size: number; files: number; nested: boolean }
  >()
  for (const { fileName, status, loaded, size } of entries) {
    if (status !== 'uploading' || !fileName.startsWith(prefix)) continue
    const slash = fileName.indexOf('/', prefix.length)
    const path = slash === -1 ? fileName : fileName.slice(0, slash)
    let sum = sums.get(path)
    if (!sum) {
      sum = { loaded: 0, size: 0, files: 0, nested: false }
      sums.set(path, sum)
    }
    sum.loaded += loaded
    sum.size += size
    sum.files += 1
    sum.nested ||= slash !== -1
  }
  return new Map(
    [...sums].map(([path, { loaded, size, files, nested }]) => {
      const percent = uploadPercent(loaded, size)
      return [path, nested ? { percent, count: files } : { percent }]
    }),
  )
}
