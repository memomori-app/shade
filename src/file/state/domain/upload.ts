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

const PROGRESS_DETAIL_BYTES = 1024 * 1024

export function uploadDetail(entry: UploadEntry): string | null {
  if (entry.status === 'failed') return entry.error
  return entry.status === 'uploading' && entry.size >= PROGRESS_DETAIL_BYTES
    ? `${Math.floor((entry.loaded / entry.size) * 100)}%`
    : null
}
