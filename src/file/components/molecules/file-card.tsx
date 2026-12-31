import { dropAttributes } from '@memomori-app/shade/file/hooks/use-drop-target'
import { clsx } from 'clsx'
import { memo } from 'react'
import { CardName } from '@memomori-app/shade/file/components/molecules/card-name'
import { SelectCheckboxOverlay } from '@memomori-app/shade/file/components/atoms/select-checkbox-overlay'
import { UploadLine } from '@memomori-app/shade/file/components/atoms/upload-line'
import { EntryIcon } from '@memomori-app/shade/file/components/molecules/entry-icon'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import {
  entryKey,
  entryLabel,
  entryMeta,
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
    upload,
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
    selected && 'ring-2 ring-selected',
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
    <CardName entry={entry} name={renameName} upload={upload} />
  )

  return (
    <div
      {...intent}
      {...dropAttributes(
        list.takesDrops && isDirectoryEntry(entry) ? entry.path : undefined,
      )}
    >
      <ItemActionsMenu
        actions={menuActions}
        href={editing ? undefined : list.getEntryHref?.(entry)}
        className={clsx(
          'group/card flex flex-col gap-2 rounded-lg',
          !editing && 'cursor-pointer',
        )}
        title={entryLabel(entry, renameName)}
        description={entryMeta(entry)}
        selectable={selectable}
        selecting={selecting}
        editing={editing}
        onSelect={(shiftKey) =>
          shiftKey && shiftToggleSelect ? shiftToggleSelect() : toggleSelect?.()
        }
        onOpen={(e) => openEntryFromClick(e, entry, list)}
      >
        <div className={cardClass}>
          {thumbnail}
          {upload && <UploadLine percent={upload.percent} />}
        </div>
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
      </ItemActionsMenu>
    </div>
  )
})
