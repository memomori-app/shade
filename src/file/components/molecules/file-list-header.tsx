import { clsx } from 'clsx'
import { SLIDE_CLASS } from '@memomori-app/shade/core/components/atoms/slide'
import { Checkbox } from '@memomori-app/shade/core/components/atoms/checkbox'
import {
  ColumnHeader,
  COLUMN_LABEL,
} from '@memomori-app/shade/file/components/atoms/column-header'
import {
  DEFAULT_COLUMNS,
  type FileColumn,
  type SortDirection,
} from '@memomori-app/shade/file/state/domain/columns'

export function FileListHeader<Field extends string>({
  sortBy,
  sortDir,
  onSort,
  nameField = 'file_name' as Field,
  columns = DEFAULT_COLUMNS as readonly FileColumn<Field>[],
  collapsed = false,
  selecting,
  allSelected,
  onToggleSelectAll,
}: {
  sortBy?: Field
  sortDir?: SortDirection
  onSort?: (field: Field) => void
  nameField?: Field
  columns?: readonly FileColumn<Field>[]
  collapsed?: boolean
  selecting?: boolean
  allSelected?: boolean
  onToggleSelectAll?: () => void
}) {
  return (
    <div
      inert={collapsed}
      className={clsx(
        'relative group/header hidden lg:flex items-center px-2 transition-[height,opacity]',
        SLIDE_CLASS,
        collapsed ? 'h-0 overflow-hidden opacity-0' : 'h-7 pb-2',
      )}
    >
      {onToggleSelectAll && (
        <div
          className={clsx(
            'absolute -left-6 inset-y-0 flex items-center justify-center pb-2',
            'opacity-0 group-hover/header:opacity-100 focus-within:opacity-100',
            selecting && 'opacity-100',
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            aria-label="Select all"
            checked={allSelected ?? false}
            indeterminate={selecting && !allSelected}
            onCheckedChange={onToggleSelectAll}
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <ColumnHeader
          label="Name"
          field={nameField}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={onSort}
        />
      </div>
      {columns.map(({ label, sortField, time }) => {
        const className = clsx('shrink-0 justify-end', time ? 'w-24' : 'w-20')
        return sortField === undefined ? (
          <span key={label} className={clsx(COLUMN_LABEL, className)}>
            {label}
          </span>
        ) : (
          <ColumnHeader
            key={label}
            label={label}
            field={sortField}
            sortBy={sortBy}
            sortDir={sortDir}
            onSort={onSort}
            className={className}
          />
        )
      })}
    </div>
  )
}
