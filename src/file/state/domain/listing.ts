import type { SelectionAction } from '@memomori-app/shade/file/state/domain/list-entry'

export type ListingSelection = {
  scope?: string
  count: number
  onClear: () => void
  actions: SelectionAction[]
  allSelected?: boolean
  onToggleSelectAll?: () => void
}

export type ListingPagination = {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}
