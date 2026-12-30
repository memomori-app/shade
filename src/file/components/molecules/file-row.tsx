import { memo, useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'
import { Check, Pencil } from 'lucide-react'
import { Timestamp } from '@memomori-app/shade/core/components/atoms/timestamp'
import {
  getBaseName,
  parentDirectoryPath,
} from '@memomori-app/shade/core/utils/path'
import { EntryIcon } from '@memomori-app/shade/file/components/molecules/entry-icon'
import { SelectCheckboxOverlay } from '@memomori-app/shade/file/components/atoms/select-checkbox-overlay'
import { UploadLine } from '@memomori-app/shade/file/components/atoms/upload-line'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'
import { RowHoverActions } from '@memomori-app/shade/file/components/molecules/row-hover-actions'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import {
  ROW_HEIGHT,
  useRowLayout,
} from '@memomori-app/shade/file/hooks/use-row-layout'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import {
  entryKey,
  entryMeta,
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { dropAttributes } from '@memomori-app/shade/file/hooks/use-drop-target'
import { SLIDE_CLASS } from '@memomori-app/shade/core/components/atoms/slide'
import { DEFAULT_COLUMNS } from '@memomori-app/shade/file/state/domain/columns'
import { uploadText } from '@memomori-app/shade/file/state/domain/upload'
import {
  openEntryFromClick,
  useEntryState,
  useFileList,
} from '@memomori-app/shade/file/state/contexts/file-list-context'

function displayName(entry: ListEntry, renamed?: string): string {
  if (renamed !== undefined) return renamed
  const name = entryName(entry)
  return isDirectoryEntry(entry) ? name : getBaseName(name)
}

function FileRowInner({
  entry,
  index,
  tabIndex,
}: {
  entry: ListEntry
  index?: number
  tabIndex?: number
}) {
  const key = entryKey(entry)
  const list = useFileList()
  const [active, setActive] = useState(false)
  const {
    actions,
    menuActions,
    editing,
    renameName,
    previewing,
    previewOpen,
    open,
    upload,
    selectable,
    selected,
    selecting,
    dragging,
    toggleSelect,
    shiftToggleSelect,
  } = useEntryState(entry, key)

  const layout = useRowLayout(list.narrow)
  const wide = layout === 'wide'
  const directory = isDirectoryEntry(entry)
  const columns = list.columns ?? DEFAULT_COLUMNS
  const primaryTime = columns.findLast((column) => column.time)?.time

  const drag = editing ? undefined : list.getRowDrag?.(entry)
  const canRename = !entry.deletedAt && list.onStartRename !== undefined
  const intent = usePrefetchIntent(
    list.onPrefetch && (() => list.onPrefetch?.(entry)),
  )

  const href = editing ? undefined : list.getEntryHref?.(entry)
  const location = list.showLocation ? parentDirectoryPath(entry.path) : null
  const rowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!editing) return
    return () => {
      if (document.activeElement !== document.body) return
      rowRef.current?.querySelector<HTMLElement>('[data-row-body]')?.focus()
    }
  }, [editing])

  const meta = upload ? (
    uploadText(upload)
  ) : (
    <>
      {primaryTime && (
        <>
          <Timestamp at={primaryTime(entry)} empty="—" /> ·{' '}
        </>
      )}
      {entryMeta(entry)}
    </>
  )

  return (
    <div
      ref={rowRef}
      data-row-index={index}
      {...dropAttributes(list.takesDrops && directory ? entry.path : undefined)}
      className={clsx('relative group/row', dragging && 'opacity-50')}
      onPointerDown={intent.onPointerDown}
      onPointerEnter={() => {
        setActive(true)
        intent.onPointerEnter()
      }}
      onPointerLeave={() => {
        setActive(false)
        intent.onPointerLeave()
      }}
      onFocus={() => setActive(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setActive(false)
      }}
      draggable={drag?.draggable}
      onDragStart={drag?.onDragStart}
      onDragEnd={drag?.onDragEnd}
    >
      <ItemActionsMenu
        actions={menuActions}
        title={displayName(entry, renameName)}
        description={meta}
        href={href}
        tabIndex={tabIndex}
        current={open}
        className={clsx(
          'relative flex items-center gap-3 rounded px-2 -outline-offset-2 transition-[height]',
          SLIDE_CLASS,
          !editing && 'cursor-pointer active:bg-surface-hover',
          !editing && !open && 'hover:bg-surface-hover',
          selected
            ? 'bg-tint/[0.08]'
            : open && layout !== 'phone'
              ? 'bg-selected-surface'
              : previewing && 'bg-surface-hover',
        )}
        height={ROW_HEIGHT[layout]}
        selectable={selectable}
        selecting={selecting}
        editing={editing}
        onSelect={(shiftKey) =>
          shiftKey && shiftToggleSelect ? shiftToggleSelect() : toggleSelect?.()
        }
        onOpen={(e) => openEntryFromClick(e, entry, list)}
      >
        {wide && selectable && toggleSelect && (
          <SelectCheckboxOverlay
            label={`Select ${entryName(entry)}`}
            selected={selected}
            selecting={selecting}
            onToggle={toggleSelect}
            onShiftToggle={shiftToggleSelect}
            className="group-hover/row:opacity-100 group-focus-within/row:opacity-100"
          />
        )}
        <EntryIcon entry={entry} />
        <div
          className={clsx(
            'relative flex h-6 min-w-0 flex-1 items-center gap-2 transition-transform',
            SLIDE_CLASS,
            !wide && '-translate-y-2.5',
          )}
        >
          {editing ? (
            <RenameInput
              name={renameName ?? entryName(entry)}
              keepExtension={!directory && !list.editsExtension}
              selectStem={!directory && list.editsExtension}
              onSubmit={(name) => list.onSubmitRename?.(entry, name)}
              onCancel={() => list.onCancelRename?.()}
            />
          ) : (
            <span className="truncate text-lg lg:text-base">
              {displayName(entry, renameName)}
            </span>
          )}
          {location && !editing && (
            <span className="min-w-0 shrink-[2] truncate text-sm text-muted">
              in {location}
            </span>
          )}
          {!editing && list.renderMark?.(entry)}
          {canRename && wide && (
            <button
              type="button"
              aria-label="Rename"
              className={clsx(
                'flex items-center justify-center shrink-0 size-6 rounded text-muted hover:text-foreground hover:bg-surface-active/60',
                editing
                  ? 'invisible'
                  : 'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer',
              )}
              onClick={(e) => {
                e.stopPropagation()
                list.onStartRename?.(entry)
              }}
            >
              <Pencil size={14} />
            </button>
          )}
          <span
            aria-hidden={wide || undefined}
            className={clsx(
              'absolute inset-x-0 top-full truncate text-sm leading-5 text-muted tabular-nums transition-opacity lg:text-xs lg:leading-4',
              SLIDE_CLASS,
              wide && 'opacity-0',
            )}
          >
            {meta}
          </span>
        </div>
        <div
          aria-hidden={!wide || undefined}
          className={clsx(
            'relative flex shrink-0 items-center transition-opacity',
            SLIDE_CLASS,
            !wide && 'pointer-events-none -ml-3 opacity-0',
          )}
        >
          {active && wide && !editing && !previewOpen && (
            <RowHoverActions actions={actions} />
          )}
          {columns.map(({ label, time }) => (
            <span
              key={label}
              className={clsx(
                'shrink-0 truncate text-xs text-muted text-right transition-[width]',
                SLIDE_CLASS,
                !wide ? 'w-0' : time ? 'w-24' : 'w-20',
              )}
            >
              {time ? (
                upload && time === primaryTime ? (
                  'Uploading'
                ) : (
                  <Timestamp at={time(entry)} empty="—" />
                )
              ) : upload ? (
                `${upload.percent}%`
              ) : (
                entryMeta(entry)
              )}
            </span>
          ))}
        </div>
        {!wide && selectable && selected && (
          <span className="flex size-6 shrink-0 items-center justify-center text-foreground">
            <Check size={18} strokeWidth={2.5} />
          </span>
        )}
        {upload && <UploadLine percent={upload.percent} />}
      </ItemActionsMenu>
    </div>
  )
}

export const FileRow = memo(FileRowInner)
