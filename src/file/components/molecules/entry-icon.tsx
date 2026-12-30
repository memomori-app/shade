import { clsx } from 'clsx'
import { Folder } from 'lucide-react'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { getExtension } from '@memomori-app/shade/core/utils/path'
import { useEntryRenderers } from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

export const rowIconSize = 20

export function PlainEntryIcon({
  name,
  directory,
  size = rowIconSize,
}: {
  name: string
  directory: boolean
  size?: number
}) {
  return directory ? (
    <Folder size={size} />
  ) : (
    <FileIcon extension={getExtension(name)} size={size} />
  )
}

export function EntryIcon({
  entry,
  size = rowIconSize,
  className,
}: {
  entry: ListEntry
  size?: number
  className?: string
}) {
  const { renderIcon } = useEntryRenderers()
  return (
    <span className={clsx('shrink-0 text-faint', className)}>
      {renderIcon?.(entry, size) ?? (
        <PlainEntryIcon
          name={entryName(entry)}
          directory={isDirectoryEntry(entry)}
          size={size}
        />
      )}
    </span>
  )
}
