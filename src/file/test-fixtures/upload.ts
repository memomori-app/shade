import type {
  UploadEntry,
  UploadSummary,
} from '@memomori-app/shade/file/state/domain/upload'

const MB = 1_000_000

function entry(
  id: number,
  fileName: string,
  status: UploadEntry['status'],
  size = 12 * 1024,
  loaded = status === 'completed' ? size : 0,
  error: string | null = null,
): UploadEntry {
  return { id, fileName, size, loaded, status, error }
}

export function summarize(entries: UploadEntry[]): UploadSummary {
  const failed = entries.filter((e) => e.status === 'failed').length
  const uploading = entries.filter((e) => e.status === 'uploading').length
  return {
    total: entries.length,
    finished: entries.length - uploading,
    failed,
    bytesTotal: entries.reduce((sum, e) => sum + e.size, 0),
    bytesLoaded: entries.reduce((sum, e) => sum + e.loaded, 0),
    allDone: uploading === 0,
    startedAt: Date.now() - 12_000,
    halted: null,
  }
}

export const uploads: UploadEntry[] = [
  entry(1, 'photos/beach.png', 'completed', 3 * MB),
  entry(2, 'photos/sunset.png', 'uploading', 40 * MB, 15 * MB),
  entry(3, 'notes.md', 'uploading'),
]

export const completedUploads = uploads.map((e) => ({
  ...e,
  status: 'completed' as const,
  loaded: e.size,
}))

export const failedUploads: UploadEntry[] = [
  entry(1, 'photos/beach.png', 'completed'),
  entry(2, 'photos/sunset.png', 'failed', 12 * 1024, 0, 'File is too large.'),
  entry(3, 'notes.md', 'failed', 12 * 1024, 0, 'Network error during upload'),
]

export const haltedUploads = failedUploads.map((e) =>
  e.status === 'failed'
    ? {
        ...e,
        error: 'Storage is full. Delete some files to make room.',
      }
    : e,
)

export const singleUpload = [
  entry(1, 'report.pdf', 'uploading', 8 * MB, 2 * MB),
]

export const manyUploads = Array.from({ length: 2000 }, (_, index) =>
  entry(
    index,
    `archive/${Math.floor(index / 50)}/file-${index}.jpg`,
    index < 900 ? 'completed' : 'uploading',
    200 * 1024,
  ),
)
