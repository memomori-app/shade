import { clsx } from 'clsx'
import { ArrowDown, ArrowUp } from 'lucide-react'

import type {
  FileColumn,
  SortDirection,
} from '@memomori-app/shade/file/state/domain/columns'
import { OVERLINE_CLASS } from '@memomori-app/shade/core/components/atoms/text'

export const COLUMN_LABEL = `flex items-center gap-1 select-none ${OVERLINE_CLASS}`

export const columnWidth = ({ time, wideScreenOnly }: FileColumn) =>
  clsx(time ? 'w-28' : 'w-24', wideScreenOnly && 'max-[64rem]:hidden')

function SortIndicator<Field extends string>({
  field,
  sortBy,
  sortDir,
}: {
  field: Field
  sortBy?: Field
  sortDir?: SortDirection
}) {
  if (sortBy !== field) return null
  return sortDir === 'asc' ? (
    <ArrowUp size={12} className="shrink-0" />
  ) : (
    <ArrowDown size={12} className="shrink-0" />
  )
}

export function ColumnHeader<Field extends string>({
  label,
  field,
  sortBy,
  sortDir,
  onSort,
  className,
}: {
  label: string
  field: Field
  sortBy?: Field
  sortDir?: SortDirection
  onSort?: (field: Field) => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={clsx(
        COLUMN_LABEL,
        'relative cursor-pointer hover:text-secondary pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.5',
        sortBy === field && 'text-secondary',
        className,
      )}
      onClick={() => onSort?.(field)}
    >
      {label}
      <SortIndicator field={field} sortBy={sortBy} sortDir={sortDir} />
    </button>
  )
}
