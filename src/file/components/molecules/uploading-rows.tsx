import { memo } from 'react'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { UploadLine } from '@memomori-app/shade/file/components/atoms/upload-line'
import { PlainEntryIcon } from '@memomori-app/shade/file/components/molecules/entry-icon'
import {
  ROW_HEIGHT,
  type RowLayout,
} from '@memomori-app/shade/file/hooks/use-row-layout'
import {
  uploadText,
  type RowUpload,
} from '@memomori-app/shade/file/state/domain/upload'

const MAX_ROWS = 20

const UploadingRow = memo(function UploadingRow({
  path,
  percent,
  count,
  layout,
}: RowUpload & { path: string; layout: RowLayout }) {
  const name = getBaseName(path)

  return (
    <div
      className="relative flex items-center gap-3 px-2 text-muted"
      style={{ height: ROW_HEIGHT[layout] }}
    >
      <span className="shrink-0 text-faint">
        <PlainEntryIcon name={name} directory={count !== undefined} />
      </span>
      <span
        className={
          layout === 'wide'
            ? 'flex min-w-0 flex-1 items-center justify-between gap-4'
            : 'flex min-w-0 flex-1 flex-col'
        }
      >
        <span className="truncate text-lg lg:text-base">{name}</span>
        <span className="shrink-0 truncate text-sm tabular-nums lg:text-xs">
          {uploadText({ percent, count })}
        </span>
      </span>
      <UploadLine percent={percent} />
    </div>
  )
})

export function UploadingRows({
  uploads,
  layout,
}: {
  uploads: readonly (readonly [path: string, upload: RowUpload])[]
  layout: RowLayout
}) {
  return uploads
    .slice(0, MAX_ROWS)
    .map(([path, upload]) => (
      <UploadingRow key={path} path={path} layout={layout} {...upload} />
    ))
}
