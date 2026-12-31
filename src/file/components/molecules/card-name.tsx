import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { useEntryRenderers } from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  uploadText,
  type RowUpload,
} from '@memomori-app/shade/file/state/domain/upload'
import {
  entryMeta,
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

function cardDisplayName(entry: ListEntry): string {
  const name = entryName(entry)
  return isDirectoryEntry(entry) ? name : getBaseName(name)
}

export function CardName({
  entry,
  name,
  upload,
}: {
  entry: ListEntry
  name?: string
  upload?: RowUpload
}) {
  const { renderMark } = useEntryRenderers()
  const displayName = name ?? cardDisplayName(entry)
  return (
    <div className="relative flex flex-col gap-0.5 w-full min-w-0 px-1">
      <div className="flex items-center gap-1 min-w-0">
        <span className="min-w-0 flex-1 text-base text-foreground truncate">
          {displayName}
        </span>
        {renderMark?.(entry)}
      </div>
      <Text as="span" variant="caption" numeric truncate>
        {upload ? uploadText(upload) : entryMeta(entry)}
      </Text>
    </div>
  )
}
