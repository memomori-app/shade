import type { FileColumn } from '@memomori-app/shade/file/state/domain/columns'

export const DELETED_COLUMN = {
  label: 'Deleted',
  sortField: 'deleted_at',
  time: (entry) => entry.deletedAt ?? null,
} as const satisfies FileColumn
