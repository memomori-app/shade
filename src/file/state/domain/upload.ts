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
