import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useEntryRenderers } from '@memomori-app/shade/file/state/contexts/file-list-context'
import {
  entryDisplayName,
  entryMeta,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

export function CardName({ entry, name }: { entry: ListEntry; name?: string }) {
  const { renderMark } = useEntryRenderers()
  const displayName = name ?? entryDisplayName(entry)
  return (
    <div className="relative flex flex-col gap-0.5 w-full min-w-0 px-1">
      <div className="flex items-center gap-1 min-w-0">
        <span className="min-w-0 flex-1 text-base text-foreground truncate">
          {displayName}
        </span>
        {renderMark?.(entry)}
      </div>
      <Text as="span" variant="caption">
        {entryMeta(entry)}
      </Text>
    </div>
  )
}
