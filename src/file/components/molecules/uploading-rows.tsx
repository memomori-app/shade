import { Folder } from 'lucide-react'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { UploadLine } from '@memomori-app/shade/file/components/atoms/upload-line'
import { rowIconSize } from '@memomori-app/shade/file/components/molecules/entry-icon'
import { getExtension } from '@memomori-app/shade/core/utils/path'
import {
  ROW_HEIGHT,
  type RowLayout,
} from '@memomori-app/shade/file/hooks/use-row-layout'
import {
  uploadText,
  type RowUpload,
} from '@memomori-app/shade/file/state/domain/upload'

export type UploadingRow = RowUpload & { name: string }

export function UploadingRows({
  rows,
  layout,
}: {
  rows: readonly UploadingRow[]
  layout: RowLayout
}) {
  return rows.map((row) => (
    <div
      key={row.name}
      className="relative flex items-center gap-3 px-2 text-muted"
      style={{ height: ROW_HEIGHT[layout] }}
    >
      <span className="shrink-0 text-faint">
        {row.count === undefined ? (
          <FileIcon extension={getExtension(row.name)} size={rowIconSize} />
        ) : (
          <Folder size={rowIconSize} />
        )}
      </span>
      <span
        className={
          layout === 'wide'
            ? 'flex min-w-0 flex-1 items-center justify-between gap-4'
            : 'flex min-w-0 flex-1 flex-col'
        }
      >
        <span className="truncate text-lg lg:text-base">{row.name}</span>
        <span className="shrink-0 truncate text-sm tabular-nums lg:text-xs">
          {uploadText(row)}
        </span>
      </span>
      <UploadLine ratio={row.ratio} />
    </div>
  ))
}
