import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useEntryRenderers } from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  uploadText,
  type RowUpload,
} from '@memomori-app/shade/file/state/domain/upload'
import {
  entryLabel,
  entryMeta,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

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
  return (
    <div className="relative flex flex-col gap-0.5 w-full min-w-0 px-1">
      <div className="flex items-center gap-1 min-w-0">
        <span className="min-w-0 flex-1 text-base text-foreground truncate">
          {entryLabel(entry, name)}
        </span>
        {renderMark?.(entry)}
      </div>
      <Text as="span" variant="caption" numeric truncate>
        {upload ? uploadText(upload) : entryMeta(entry)}
      </Text>
    </div>
  )
}
