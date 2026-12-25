import type { ReactNode } from 'react'
import { FileIcon } from '@memomori-app/shade/core/components/atoms/file-icon'
import {
  getBaseName,
  getExtension,
  parentDirectoryPath,
} from '@memomori-app/shade/core/utils/path'

export function PreviewCardHeader({
  path,
  folder = parentDirectoryPath(path),
  children,
}: {
  path: string
  folder?: string | null
  children?: ReactNode
}) {
  const name = getBaseName(path)
  return (
    <div className="flex min-w-0 items-center gap-2 border-b border-line px-3 py-2.5 text-sm">
      <span className="shrink-0 text-muted">
        <FileIcon extension={getExtension(name)} size={16} />
      </span>
      <span className="truncate font-medium">{name}</span>
      {folder && (
        <span className="min-w-0 truncate text-xs text-muted">{folder}</span>
      )}
      {children && <span className="ml-auto shrink-0">{children}</span>}
    </div>
  )
}
