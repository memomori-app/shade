import { useMemo, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { TriangleAlert } from 'lucide-react'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { SkeletonRows } from '@memomori-app/shade/core/components/atoms/skeleton'
import { LoadMore } from '@memomori-app/shade/core/components/molecules/load-more'
import { FileListHeader } from '@memomori-app/shade/file/components/molecules/file-list-header'
import { FileGrid } from '@memomori-app/shade/file/components/organisms/file-grid'
import { FileList } from '@memomori-app/shade/file/components/organisms/file-list'
import {
  ROW_HEIGHT,
  useRowLayout,
} from '@memomori-app/shade/file/hooks/use-row-layout'
import type { Revealed } from '@memomori-app/shade/file/hooks/use-reveal-preview'
import type { ListSort } from '@memomori-app/shade/file/components/molecules/sort-menu'
import { UploadingRows } from '@memomori-app/shade/file/components/molecules/uploading-rows'
import {
  FileListProvider,
  staleFileList,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import type { FileColumn } from '@memomori-app/shade/file/state/domain/columns'
import type { FileViewMode } from '@memomori-app/shade/file/state/domain/file-view-mode'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'
import type {
  ListingPagination,
  ListingSelection,
} from '@memomori-app/shade/file/state/domain/listing'

type ListingLabels = {
  loading: string
  error: { title: string; description?: string }
  count: (count: number) => string
}

function listingStatus({
  labels,
  pending,
  isError,
  count,
}: {
  labels: ListingLabels
  pending: boolean
  isError: boolean
  count: number
}): string {
  if (isError) return labels.error.title
  if (pending && count === 0) return labels.loading
  return labels.count(count)
}

function unlisted(
  uploads: FileListContextValue['uploads'],
  entries: readonly ListEntry[],
) {
  if (!uploads || uploads.size === 0) return []
  const listed = new Set(entries.map((entry) => entry.path))
  return [...uploads].filter(([path]) => !listed.has(path))
}

function swallow(e: React.SyntheticEvent) {
  e.preventDefault()
  e.stopPropagation()
}

function stop(e: React.SyntheticEvent) {
  e.stopPropagation()
}

export function FileBrowser<Entry extends ListEntry, Field extends string>({
  listing,
  labels,
  ready,
  list,
  entries,
  selection,
  sort,
  nameField,
  columns,
  pagination,
  emptyState,
  viewMode = 'list',
  onGridColumns,
  isLoading = false,
  isPlaceholder = false,
  isError = false,
  onRetry,
}: {
  listing: string
  labels: ListingLabels
  ready: boolean
  list: FileListContextValue<Entry>
  entries: Entry[]
  selection: ListingSelection
  sort?: Omit<ListSort<Field>, 'options'>
  nameField?: Field
  columns?: readonly FileColumn<Field>[]
  pagination?: ListingPagination
  emptyState: ReactNode
  viewMode?: FileViewMode
  onGridColumns?: (columns: number) => void
  isLoading?: boolean
  isPlaceholder?: boolean
  isError?: boolean
  onRetry?: () => void
}) {
  const pending = isLoading || isPlaceholder
  const layout = useRowLayout(list.narrow)
  const revealed = useMemo<Revealed>(() => ({}), [listing])
  const settled: FileListContextValue<Entry> = {
    ...list,
    selectionActions: selection.actions,
    columns,
  }
  const uploading = useMemo(
    () => unlisted(list.uploads, entries),
    [list.uploads, entries],
  )
  const uploadingRows = <UploadingRows uploads={uploading} layout={layout} />
  const header = (
    <FileListHeader
      sortBy={sort?.field}
      sortDir={sort?.direction}
      onSort={sort?.onSort}
      nameField={nameField}
      columns={columns}
      collapsed={list.narrow}
      selecting={selection.count > 0}
      allSelected={selection.allSelected}
      onToggleSelectAll={selection.onToggleSelectAll}
    />
  )

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {listingStatus({ labels, pending, isError, count: entries.length })}
      </div>

      {pending && entries.length === 0 && !isError && (
        <div aria-busy className="@container mt-2">
          {viewMode === 'list' && header}
          <SkeletonRows rowHeight={ROW_HEIGHT[layout]} />
        </div>
      )}

      {!pending &&
        entries.length === 0 &&
        (isError ? (
          <Message
            role="alert"
            icon={<TriangleAlert size={48} />}
            title={labels.error.title}
            description={labels.error.description}
            onRetry={onRetry}
          />
        ) : (
          uploading.length === 0 && emptyState
        ))}

      {entries.length === 0 && uploadingRows}

      {entries.length > 0 && (
        <FileListProvider value={ready ? settled : staleFileList(settled)}>
          <div
            aria-busy={isPlaceholder}
            inert={isPlaceholder}
            onClickCapture={ready ? undefined : swallow}
            onContextMenuCapture={ready ? undefined : swallow}
            onTouchStartCapture={ready ? undefined : stop}
            className={clsx(
              '@container flex flex-col relative mt-2',
              isPlaceholder && 'opacity-50',
            )}
          >
            {viewMode === 'list' && header}
            {uploadingRows}
            {viewMode === 'grid' ? (
              <FileGrid
                entries={entries}
                onColumnsChange={onGridColumns}
                revealed={revealed}
              />
            ) : (
              <FileList key={listing} entries={entries} revealed={revealed} />
            )}
            {pagination && (
              <LoadMore
                key={entries.length}
                hasNextPage={pagination.hasNextPage}
                isFetchingNextPage={pagination.isFetchingNextPage}
                onLoadMore={pagination.onLoadMore}
              />
            )}
          </div>
        </FileListProvider>
      )}
    </>
  )
}
