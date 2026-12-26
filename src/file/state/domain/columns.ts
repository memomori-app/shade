import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export type SortDirection = 'asc' | 'desc'

export type FileColumn<Field extends string = string> = {
  label: string
  sortField?: Field
  time?: (entry: ListEntry) => number | null
}

export const CREATED_COLUMN = {
  label: 'Created',
  sortField: 'created_at',
  time: (entry) => entry.createdAt ?? null,
} as const satisfies FileColumn

export const UPDATED_COLUMN = {
  label: 'Updated',
  sortField: 'updated_at',
  time: (entry) => entry.updatedAt,
} as const satisfies FileColumn

export const DELETED_COLUMN = {
  label: 'Deleted',
  sortField: 'deleted_at',
  time: (entry) => entry.deletedAt,
} as const satisfies FileColumn

export const SIZE_COLUMN = { label: 'Size' } as const satisfies FileColumn

export const SORTED_SIZE_COLUMN = {
  label: 'Size',
  sortField: 'size',
} as const satisfies FileColumn

export const DEFAULT_COLUMNS: readonly FileColumn[] = [
  UPDATED_COLUMN,
  SIZE_COLUMN,
]
