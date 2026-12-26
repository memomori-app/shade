import { memo, useEffect, useRef, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { Check, Pencil } from 'lucide-react'
import { Timestamp } from '@memomori-app/shade/core/components/atoms/timestamp'
import {
  parentDirectoryPath,
  renamePath,
} from '@memomori-app/shade/core/utils/path'
import { FileName } from '@memomori-app/shade/file/components/atoms/file-name'
import {
  EntryIcon,
  rowIconSize,
} from '@memomori-app/shade/file/components/molecules/entry-icon'
import { SelectCheckboxOverlay } from '@memomori-app/shade/file/components/atoms/select-checkbox-overlay'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'
import { RowHoverActions } from '@memomori-app/shade/file/components/molecules/row-hover-actions'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import {
  entryKey,
  entryMeta,
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { DEFAULT_COLUMNS } from '@memomori-app/shade/file/state/domain/columns'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import {
  openEntryFromClick,
  useEntryState,
  useFileList,
} from '@memomori-app/shade/file/state/contexts/file-list-context'

const nameTextClass =
  'lg:px-1.5 py-1 -my-px lg:border lg:border-transparent leading-none'

function CompactSelectedCheck() {
  return (
    <span className="lg:hidden flex items-center justify-center shrink-0 size-6 text-foreground">
      <Check size={18} strokeWidth={2.5} />
    </span>
  )
}

function RowContextMenu({
  actions,
  children,
  selected,
  selecting,
  editing,
  previewing,
  href,
  tabIndex,
  onSelect,
  onOpen,
}: {
  actions: MenuAction[]
  children: ReactNode
  selected: boolean
  selecting: boolean
  editing?: boolean
  previewing?: boolean
  href?: string
  tabIndex?: number
  onSelect: (shiftKey: boolean) => void
  onOpen: (e: React.MouseEvent) => void
}) {
  return (
    <ItemActionsMenu
      actions={actions}
      href={href}
      tabIndex={tabIndex}
      className={clsx(
        'relative flex items-center gap-2 lg:px-2 py-2 rounded -outline-offset-2',
        !editing &&
          'cursor-pointer hover:bg-surface-hover active:bg-surface-hover',
        selected ? 'bg-shade/[0.08]' : previewing && 'bg-surface-hover',
      )}
      kebabClassName="flex items-center justify-center shrink-0 size-8 -my-1 rounded text-muted hover:text-foreground hover:bg-surface-active/60 cursor-pointer"
      kebabIconSize={16}
      selecting={selecting}
      editing={editing}
      onSelect={onSelect}
      onOpen={onOpen}
    >
      {(kebab) => (
        <>
          {children}
          {kebab}
        </>
      )}
    </ItemActionsMenu>
  )
}

const iconClassName = 'hidden lg:flex'

function EntryName({ entry, name }: { entry: ListEntry; name?: string }) {
  if (isDirectoryEntry(entry)) {
    return (
      <span className="inline-flex items-center gap-1.5 min-w-0 overflow-hidden">
        <EntryIcon entry={entry} className={iconClassName} />
        <span
          className={clsx(
            'overflow-hidden text-ellipsis whitespace-nowrap',
            nameTextClass,
          )}
        >
          {name ?? entryName(entry)}
        </span>
      </span>
    )
  }

  return (
    <FileName
      fileName={
        name === undefined ? entryName(entry) : renamePath(entry.path, name)
      }
      iconSize={rowIconSize}
      iconClassName={iconClassName}
      textClassName={nameTextClass}
    />
  )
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
    selectable,
    selected,
    selecting,
    dragging,
    dropTarget,
    toggleSelect,
    shiftToggleSelect,
  } = useEntryState(entry, key)

  const columns = list.columns ?? DEFAULT_COLUMNS
  const primaryTime = columns.findLast((column) => column.time)?.time

  const drag = editing ? undefined : list.getRowDrag?.(entry)
  const drop = list.getRowDrop?.(entry)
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

  return (
    <div
      ref={rowRef}
      data-row-index={index}
      className={clsx(
        'relative group/row',
        dragging && 'opacity-50',
        dropTarget && 'rounded-md ring-2 ring-line-hover',
      )}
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
      onDragOver={drop?.onDragOver}
      onDragLeave={drop?.onDragLeave}
      onDrop={drop?.onDrop}
    >
      <RowContextMenu
        actions={menuActions}
        selected={selected}
        selecting={selecting}
        editing={editing}
        previewing={previewing}
        href={href}
        tabIndex={tabIndex}
        onSelect={(shiftKey) =>
          shiftKey && shiftToggleSelect ? shiftToggleSelect() : toggleSelect?.()
        }
        onOpen={(e) => openEntryFromClick(e, entry, list)}
      >
        {selectable && toggleSelect && (
          <SelectCheckboxOverlay
            label={`Select ${entryName(entry)}`}
            selected={selected}
            selecting={selecting}
            onToggle={toggleSelect}
            onShiftToggle={shiftToggleSelect}
            className="group-hover/row:opacity-100 group-focus-within/row:opacity-100"
          />
        )}
        <div className="flex flex-1 min-w-0 items-start lg:items-center gap-2 lg:gap-0">
          <EntryIcon
            entry={entry}
            className="lg:hidden mt-0.5 flex items-center justify-center size-5"
          />
          <div className="flex flex-col min-w-0 flex-1 lg:flex-row lg:items-center">
            <span className="flex items-center gap-2 leading-none min-w-0 flex-1 lg:min-h-8 text-lg lg:text-base">
              {editing ? (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <EntryIcon entry={entry} className={iconClassName} />
                  <RenameInput
                    name={renameName ?? entryName(entry)}
                    keepExtension={
                      !isDirectoryEntry(entry) && !list.editsExtension
                    }
                    selectStem={!isDirectoryEntry(entry) && list.editsExtension}
                    onSubmit={(name) => list.onSubmitRename?.(entry, name)}
                    onCancel={() => list.onCancelRename?.()}
                  />
                </span>
              ) : (
                <EntryName entry={entry} name={renameName} />
              )}
              {location && !editing && (
                <span className="min-w-0 shrink-[2] truncate text-sm text-muted">
                  in {location}
                </span>
              )}
              {!editing && list.renderMark?.(entry)}
              {canRename && (
                <button
                  type="button"
                  aria-label="Rename"
                  className={clsx(
                    'hidden lg:flex items-center justify-center shrink-0 size-6 rounded text-muted hover:text-foreground hover:bg-surface-active/60',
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
            </span>
            <span className="lg:hidden mt-1 text-sm text-muted truncate">
              {primaryTime && (
                <>
                  <Timestamp at={primaryTime(entry)} empty="—" /> ·{' '}
                </>
              )}
              {entryMeta(entry)}
            </span>
          </div>
          <div className="relative hidden lg:flex shrink-0 items-center">
            {active && !editing && !previewOpen && (
              <RowHoverActions actions={actions} />
            )}
            {columns.map(({ label, time }) => (
              <span
                key={label}
                className={clsx(
                  'shrink-0 text-xs text-muted text-right',
                  time ? 'w-24' : 'w-20',
                )}
              >
                {time ? (
                  <Timestamp at={time(entry)} empty="—" />
                ) : (
                  entryMeta(entry)
                )}
              </span>
            ))}
          </div>
        </div>
        {selectable && selected && <CompactSelectedCheck />}
      </RowContextMenu>
    </div>
  )
}

export const FileRow = memo(FileRowInner)
