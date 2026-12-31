import { X } from 'lucide-react'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { UploadStatusIcon } from '@memomori-app/shade/file/components/atoms/upload-status-icon'
import {
  uploadPercent,
  type UploadEntry,
} from '@memomori-app/shade/file/state/domain/upload'
import {
  getBaseName,
  parentDirectoryPath,
} from '@memomori-app/shade/core/utils/path'

const PROGRESS_DETAIL_BYTES = 1024 * 1024

export function UploadProgressRow({
  entry,
  onRemove,
}: {
  entry: UploadEntry
  onRemove: (id: number) => void
}) {
  const dir = parentDirectoryPath(entry.fileName)
  const detail =
    entry.status === 'failed'
      ? entry.error
      : entry.status === 'uploading' && entry.size >= PROGRESS_DETAIL_BYTES
        ? `${uploadPercent(entry.loaded, entry.size)}%`
        : null
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <UploadStatusIcon status={entry.status} />
      <div className="flex-1 min-w-0">
        <Text as="div" truncate>
          {getBaseName(entry.fileName)}
        </Text>
        {(dir || detail) && (
          <div className="flex gap-2 text-xs text-muted">
            {dir && <span className="truncate">{dir}</span>}
            {detail && (
              <span
                className={`shrink-0 tabular-nums ${entry.status === 'failed' ? 'text-danger' : ''}`}
              >
                {detail}
              </span>
            )}
          </div>
        )}
      </div>
      <IconButton size="sm" label="Remove" onClick={() => onRemove(entry.id)}>
        <X />
      </IconButton>
    </div>
  )
}
