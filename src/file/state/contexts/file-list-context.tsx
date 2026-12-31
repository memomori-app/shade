import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useSelector } from '@tanstack/react-store'
import { shallow, Store } from '@tanstack/store'
import { buildSelectionActions } from '@memomori-app/shade/file/lib/entry-actions'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import type { FileColumn } from '@memomori-app/shade/file/state/domain/columns'
import type { RowUpload } from '@memomori-app/shade/file/state/domain/upload'
import type {
  ListEntry,
  SelectionAction,
} from '@memomori-app/shade/file/state/domain/list-entry'

export type RowDragHandlers = {
  draggable: true
  onDragStart: (e: React.DragEvent) => void
  onDragEnd: (e: React.DragEvent) => void
}

export type FileListContextValue<Entry extends ListEntry = ListEntry> = {
  selected: Set<string>
  selecting: boolean
  previewId?: string
  editingKey?: string | null
  renameNames?: ReadonlyMap<string, string>
  onOpen: (entry: Entry) => void
  onPrefetch?: (entry: Entry) => void
  getActions: (entry: Entry) => MenuAction[]
  pendingActionsOf?: (id: string) => string
  selectionActions?: SelectionAction[]
  columns?: readonly FileColumn[]
  showLocation?: boolean
  editsExtension?: boolean
  renderThumbnail?: (entry: Entry) => ReactNode
  renderIcon?: (entry: Entry, size: number) => ReactNode
  renderMark?: (entry: Entry) => ReactNode
  getEntryHref?: (entry: Entry) => string | undefined
  onToggleSelect?: (entry: Entry) => void
  onShiftToggleSelect?: (entry: Entry) => void
  onStartRename?: (entry: Entry) => void
  onSubmitRename?: (entry: Entry, name: string) => void
  onCancelRename?: () => void
  narrow?: boolean
  openPath?: string
  uploads?: ReadonlyMap<string, RowUpload>
  takesDrops?: boolean
  draggingKeys?: Set<string>
  getRowDrag?: (entry: Entry) => RowDragHandlers | undefined
}

export type FileListHandlers = Omit<
  FileListContextValue,
  | 'selected'
  | 'selecting'
  | 'previewId'
  | 'editingKey'
  | 'renameNames'
  | 'getActions'
  | 'pendingActionsOf'
  | 'openPath'
  | 'uploads'
  | 'draggingKeys'
>

type FileListRowState = {
  selected: Set<string>
  selecting: boolean
  previewId?: string
  editingKey: string | null
  renameNames: ReadonlyMap<string, string>
  getActions: (entry: ListEntry) => MenuAction[]
  pendingActionsOf?: (id: string) => string
  selectionActions?: SelectionAction[]
  draggingKeys: Set<string>
  openPath?: string
  uploads: ReadonlyMap<string, RowUpload>
}

const NO_KEYS: Set<string> = new Set()
const NO_UPLOADS: ReadonlyMap<string, RowUpload> = new Map()
const NO_RENAMES: ReadonlyMap<string, string> = new Map()

const FileListContext = createContext<FileListHandlers | null>(null)
const FileListRowStateContext = createContext<Store<FileListRowState> | null>(
  null,
)

const OPTIONAL_HANDLERS = [
  'onPrefetch',
  'getEntryHref',
  'onToggleSelect',
  'onShiftToggleSelect',
  'onStartRename',
  'onSubmitRename',
  'onCancelRename',
  'getRowDrag',
] as const

function handlerSignature(value: FileListContextValue): string {
  return OPTIONAL_HANDLERS.filter((key) => value[key] !== undefined).join('|')
}

function rowStateOf(value: FileListContextValue): FileListRowState {
  return {
    selected: value.selected,
    selecting: value.selecting,
    previewId: value.previewId,
    editingKey: value.editingKey ?? null,
    renameNames: value.renameNames ?? NO_RENAMES,
    getActions: value.getActions,
    pendingActionsOf: value.pendingActionsOf,
    selectionActions: value.selectionActions,
    draggingKeys: value.draggingKeys ?? NO_KEYS,
    openPath: value.openPath,
    uploads: value.uploads ?? NO_UPLOADS,
  }
}

function sameColumns(
  a: readonly FileColumn[] | undefined,
  b: readonly FileColumn[] | undefined,
): boolean {
  if (a === b) return true
  return (
    a !== undefined &&
    b !== undefined &&
    a.length === b.length &&
    a.every((column, index) => column === b[index])
  )
}

function useStableHandlers(value: FileListContextValue): FileListHandlers {
  const latest = useRef(value)
  latest.current = value
  const signature = handlerSignature(value)
  const stableColumns = useRef(value.columns)
  if (!sameColumns(stableColumns.current, value.columns))
    stableColumns.current = value.columns
  const columns = stableColumns.current
  const {
    showLocation,
    editsExtension,
    narrow,
    takesDrops,
    renderThumbnail,
    renderIcon,
    renderMark,
  } = value

  return useMemo(() => {
    const defined = new Set(signature.split('|'))
    const handlers: Record<string, unknown> = {
      columns,
      showLocation,
      editsExtension,
      narrow,
      takesDrops,
      renderThumbnail,
      renderIcon,
      renderMark,
      onOpen: (entry: ListEntry) => latest.current.onOpen(entry),
    }
    for (const key of OPTIONAL_HANDLERS) {
      if (!defined.has(key)) continue
      handlers[key] = (...args: unknown[]) =>
        (latest.current[key] as ((...a: unknown[]) => unknown) | undefined)?.(
          ...args,
        )
    }
    return handlers as FileListHandlers
  }, [
    signature,
    columns,
    showLocation,
    editsExtension,
    narrow,
    takesDrops,
    renderThumbnail,
    renderIcon,
    renderMark,
  ])
}

export function FileListProvider<Entry extends ListEntry>({
  value: typed,
  children,
}: {
  value: FileListContextValue<Entry>
  children: ReactNode
}) {
  const value = typed as unknown as FileListContextValue
  const handlers = useStableHandlers(value)
  const [store] = useState(() => new Store(rowStateOf(value)))
  const rowState = rowStateOf(value)

  useLayoutEffect(() => {
    store.setState((prev) => (shallow(prev, rowState) ? prev : rowState))
  })

  return (
    <FileListContext value={handlers}>
      <FileListRowStateContext value={store}>
        {children}
      </FileListRowStateContext>
    </FileListContext>
  )
}

export function useEntryRenderers(): Pick<
  FileListHandlers,
  'renderIcon' | 'renderMark'
> {
  return useContext(FileListContext) ?? {}
}

export function useFileList(): FileListHandlers {
  const ctx = useContext(FileListContext)
  if (!ctx) throw new Error('Missing FileListProvider')
  return ctx
}

function useFileListRowState<T>(selector: (state: FileListRowState) => T): T {
  const store = useContext(FileListRowStateContext)
  if (!store) throw new Error('Missing FileListProvider')
  return useSelector(store, selector, { compare: shallow })
}

export function usePreviewId(): string | undefined {
  return useFileListRowState((row) => row.previewId)
}

export function useOpenPath(): string | undefined {
  return useFileListRowState((row) => row.openPath)
}

export function usePreviewOpen(): boolean {
  return useFileListRowState((row) => row.previewId != null)
}

export function useEntryState(entry: ListEntry, key: string) {
  const ctx = useFileList()
  const state = useFileListRowState((row) => ({
    selecting: row.selecting,
    selected: row.selected.has(key),
    selectedCount: row.selected.has(key) ? row.selected.size : 0,
    previewing: entry.kind !== 'directory' && row.previewId === entry.id,
    previewOpen: row.previewId != null,
    editing: row.editingKey === key,
    renameName: row.renameNames.get(entry.id),
    getActions: row.getActions,
    pendingActions: row.pendingActionsOf?.(entry.id),
    selectionActions: row.selected.has(key) ? row.selectionActions : undefined,
    dragging: row.draggingKeys.has(key),
    open: row.openPath === entry.path,
    uploadPercent: row.uploads.get(entry.path)?.percent,
    uploadCount: row.uploads.get(entry.path)?.count,
  }))

  const actions = state.getActions(entry)
  const selectable = ctx.onToggleSelect !== undefined
  const renameable =
    ctx.onSubmitRename !== undefined && ctx.onCancelRename !== undefined

  return {
    selecting: state.selecting,
    selectable,
    selected: state.selected,
    dragging: state.dragging,
    open: state.open,
    upload:
      state.uploadPercent === undefined
        ? undefined
        : { percent: state.uploadPercent, count: state.uploadCount },
    previewing: state.previewing,
    previewOpen: state.previewOpen,
    editing: renameable && state.editing,
    renameName: state.renameName,
    actions,
    menuActions: state.selectionActions?.length
      ? buildSelectionActions(state.selectionActions, state.selectedCount)
      : actions,
    toggleSelect: selectable ? () => ctx.onToggleSelect?.(entry) : undefined,
    shiftToggleSelect:
      selectable && ctx.onShiftToggleSelect
        ? () => ctx.onShiftToggleSelect?.(entry)
        : undefined,
  }
}

export function staleFileList<Entry extends ListEntry>(
  list: FileListContextValue<Entry>,
): FileListContextValue<Entry> {
  return {
    ...list,
    editingKey: null,
    onOpen: () => {},
    onPrefetch: undefined,
    getEntryHref: undefined,
    onToggleSelect: undefined,
    onShiftToggleSelect: undefined,
    onStartRename: undefined,
    onSubmitRename: undefined,
    onCancelRename: undefined,
    draggingKeys: undefined,
    getRowDrag: undefined,
  }
}

export function openEntryFromClick(
  e: React.MouseEvent,
  entry: ListEntry,
  ctx: Pick<FileListHandlers, 'onOpen' | 'getEntryHref'>,
) {
  const href = ctx.getEntryHref?.(entry)
  if (href && (e.ctrlKey || e.metaKey)) {
    window.open(href, '_blank', 'noopener')
    return
  }
  ctx.onOpen(entry)
}
