import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { clsx } from 'clsx'
import { memo } from 'react'
import { CardName } from '@memomori-app/shade/file/components/molecules/card-name'
import { SelectCheckboxOverlay } from '@memomori-app/shade/file/components/atoms/select-checkbox-overlay'
import { EntryIcon } from '@memomori-app/shade/file/components/molecules/entry-icon'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import {
  entryKey,
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import {
  openEntryFromClick,
  useEntryState,
  useFileList,
} from '@memomori-app/shade/file/state/contexts/file-list-context'

const THUMBNAIL_ICON_SIZE = 64

export const FileCard = memo(function FileCard({
  entry,
}: {
  entry: ListEntry
}) {
  const key = entryKey(entry)
  const list = useFileList()
  const {
    menuActions,
    editing,
    renameName,
    previewing,
    selectable,
    selected,
    selecting,
    toggleSelect,
    shiftToggleSelect,
  } = useEntryState(entry, key)
  const intent = usePrefetchIntent(
    list.onPrefetch && (() => list.onPrefetch?.(entry)),
  )

  const cardClass = clsx(
    'relative flex items-center justify-center aspect-square w-full overflow-hidden rounded-lg transition-colors',
    !editing && 'group-hover/card:bg-surface-hover',
    previewing && 'ring-2 ring-line-strong',
    selected && 'ring-2 ring-line-muted',
  )

  const thumbnail =
    isDirectoryEntry(entry) || !list.renderThumbnail ? (
      <EntryIcon entry={entry} size={THUMBNAIL_ICON_SIZE} />
    ) : (
      list.renderThumbnail(entry)
    )

  const name = editing ? (
    <div className="relative flex items-center gap-1 w-full min-w-0 px-1">
      <RenameInput
        name={renameName ?? entryName(entry)}
        keepExtension={!isDirectoryEntry(entry) && !list.editsExtension}
        selectStem={!isDirectoryEntry(entry) && list.editsExtension}
        onSubmit={(next) => list.onSubmitRename?.(entry, next)}
        onCancel={() => list.onCancelRename?.()}
      />
    </div>
  ) : (
    <CardName entry={entry} name={renameName} />
  )

  return (
    <div {...intent}>
      <ItemActionsMenu
        actions={menuActions}
        href={editing ? undefined : list.getEntryHref?.(entry)}
        className={clsx(
          'group/card flex flex-col gap-2 rounded-lg',
          !editing && 'cursor-pointer',
        )}
        kebabClassName="flex items-center justify-center shrink-0 size-7 rounded-sm text-faint hover:text-foreground cursor-pointer"
        kebabIconSize={14}
        selecting={selecting}
        editing={editing}
        onSelect={(shiftKey) =>
          shiftKey && shiftToggleSelect ? shiftToggleSelect() : toggleSelect?.()
        }
        onOpen={(e) => openEntryFromClick(e, entry, list)}
      >
        {(kebab) =>
          kebab ? (
            <>
              <div className={cardClass}>{thumbnail}</div>
              <Flex gap={1} align="center">
                <div className="flex-1 min-w-0">{name}</div>
                {kebab}
              </Flex>
            </>
          ) : (
            <>
              <div className={cardClass}>{thumbnail}</div>
              <div className="relative">
                {selectable && toggleSelect && (
                  <SelectCheckboxOverlay
                    label={`Select ${entryName(entry)}`}
                    selected={selected}
                    selecting={selecting}
                    onToggle={toggleSelect}
                    onShiftToggle={shiftToggleSelect}
                    className="group-hover/card:opacity-100 group-focus-within/card:opacity-100"
                  />
                )}
                {name}
              </div>
            </>
          )
        }
      </ItemActionsMenu>
    </div>
  )
})
