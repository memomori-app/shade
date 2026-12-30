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

export type RowUpload = { ratio: number; count?: number }

export function uploadText({ ratio, count }: RowUpload): string {
  const percent = `${Math.floor(ratio * 100)}%`
  if (count === undefined) return `Uploading · ${percent}`
  return `Uploading ${count} ${count === 1 ? 'file' : 'files'} · ${percent}`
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
    const [name = '', ...rest] = fileName.slice(prefix.length).split('/')
    const path = `${prefix}${name}`
    const sum = sums.get(path) ?? {
      loaded: 0,
      size: 0,
      files: 0,
      nested: false,
    }
    sums.set(path, {
      loaded: sum.loaded + loaded,
      size: sum.size + size,
      files: sum.files + 1,
      nested: sum.nested || rest.length > 0,
    })
  }
  return new Map(
    [...sums].map(([path, { loaded, size, files, nested }]) => {
      const ratio = size === 0 ? 0 : Math.min(1, loaded / size)
      return [path, nested ? { ratio, count: files } : { ratio }]
    }),
  )
}
