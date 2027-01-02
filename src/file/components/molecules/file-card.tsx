import { dropAttributes } from '@memomori-app/shade/file/hooks/use-drop-target'
import { clsx } from 'clsx'
import { memo } from 'react'
import { CardName } from '@memomori-app/shade/file/components/molecules/card-name'
import { FolderName } from '@memomori-app/shade/file/components/molecules/folder-name'
import { SelectCheckboxOverlay } from '@memomori-app/shade/file/components/atoms/select-checkbox-overlay'
import { UploadLine } from '@memomori-app/shade/file/components/atoms/upload-line'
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

  const directory = isDirectoryEntry(entry)

  const cardClass = clsx(
    'relative flex items-center justify-center aspect-square w-full overflow-hidden rounded-lg transition-colors group-data-[popup-open]/card:bg-surface-hover',
    !editing && 'group-hover/card:bg-surface-hover',
    previewing && 'ring-2 ring-line-strong',
    selected && 'ring-2 ring-selected',
  )

  const checkbox = selectable && toggleSelect && (
    <SelectCheckboxOverlay
      label={`Select ${entryName(entry)}`}
      selected={selected}
      selecting={selecting}
      onToggle={toggleSelect}
      onShiftToggle={shiftToggleSelect}
      className="group-hover/card:opacity-100 group-focus-within/card:opacity-100"
    />
  )

  const rename = editing && (
    <div className="relative flex items-center gap-1 w-full min-w-0">
      <RenameInput
        name={renameName ?? entryName(entry)}
        keepExtension={!directory && !list.editsExtension}
        selectStem={!directory && list.editsExtension}
        onSubmit={(next) => list.onSubmitRename?.(entry, next)}
        onCancel={() => list.onCancelRename?.()}
      />
    </div>
  )

  return (
    <div
      {...intent}
      {...dropAttributes(list.takesDrops && directory ? entry.path : undefined)}
      className={clsx('min-w-0', directory && '-mx-2 rounded-lg')}
    >
      <ItemActionsMenu
        actions={menuActions}
        href={editing ? undefined : list.getEntryHref?.(entry)}
        className={clsx(
          'group/card flex rounded-lg',
          directory
            ? 'relative h-11 items-center gap-2.5 px-2 data-[popup-open]:bg-surface-hover'
            : 'flex-col gap-2',
          directory && selected && 'bg-selected-surface',
          directory && !editing && !selected && 'hover:bg-surface-hover',
          !editing && 'cursor-pointer',
        )}
        selectable={selectable}
        selecting={selecting}
        editing={editing}
        onSelect={(shiftKey) =>
          shiftKey && shiftToggleSelect ? shiftToggleSelect() : toggleSelect?.()
        }
        onOpen={(e) => openEntryFromClick(e, entry, list)}
      >
        {directory ? (
          <>
            <div className="relative shrink-0">
              {checkbox}
              <EntryIcon entry={entry} />
            </div>
            {rename || <FolderName entry={entry} name={renameName} />}
          </>
        ) : (
          <>
            <div className={cardClass}>
              {list.renderThumbnail?.(entry) ?? (
                <EntryIcon entry={entry} size={THUMBNAIL_ICON_SIZE} />
              )}
              {upload && <UploadLine percent={upload.percent} />}
            </div>
            <div className="relative">
              {checkbox}
              {rename || (
                <CardName entry={entry} name={renameName} upload={upload} />
              )}
            </div>
          </>
        )}
      </ItemActionsMenu>
    </div>
  )
})
