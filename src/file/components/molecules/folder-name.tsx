import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useEntryRenderers } from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  entryLabel,
  entryMeta,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

export function FolderName({
  entry,
  name,
}: {
  entry: ListEntry
  name?: string
}) {
  const { renderMark } = useEntryRenderers()
  const meta = entryMeta(entry)
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="min-w-0 text-base text-foreground truncate">
        {entryLabel(entry, name)}
      </span>
      {renderMark?.(entry)}
      <span className="shrink-0" title={meta}>
        <Text as="span" variant="caption" numeric>
          {entry.itemCount ?? meta}
        </Text>
      </span>
    </div>
  )
}
