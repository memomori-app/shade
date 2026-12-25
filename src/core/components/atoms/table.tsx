import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { rem } from '@memomori-app/shade/core/utils/rem'

const shownFrom = {
  sm: 'hidden sm:block',
  lg: 'hidden lg:block',
}

type TableColumn<Row> = {
  header?: string
  width?: number
  align?: 'end'
  from?: keyof typeof shownFrom
  cell: (row: Row) => ReactNode
}

function columnProps({
  width,
  align,
  from,
}: Pick<TableColumn<never>, 'width' | 'align' | 'from'>) {
  return {
    className: clsx(
      width ? 'shrink-0' : 'min-w-0 flex-1',
      align === 'end' && 'pr-1 text-right',
      from && shownFrom[from],
    ),
    style: width ? { width: rem(width) } : undefined,
  }
}

export function Table<Row>({
  label,
  columns,
  rows,
  rowKey,
  headerFrom,
}: {
  label: string
  columns: readonly TableColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => string | number
  headerFrom?: 'lg'
}) {
  return (
    <Stack role="table" aria-label={label}>
      <div
        role="row"
        className={clsx(
          'items-center gap-2 px-2 pb-2 text-xs font-semibold text-muted uppercase tracking-widest',
          headerFrom === 'lg' ? 'hidden lg:flex' : 'flex',
        )}
      >
        {columns.map((column, index) => (
          <div key={index} role="columnheader" {...columnProps(column)}>
            {column.header}
          </div>
        ))}
      </div>
      {rows.map((row) => (
        <div
          key={rowKey(row)}
          role="row"
          className="flex items-center gap-2 border-b border-line p-2 last:border-b-0"
        >
          {columns.map((column, index) => (
            <div key={index} role="cell" {...columnProps(column)}>
              {column.cell(row)}
            </div>
          ))}
        </div>
      ))}
    </Stack>
  )
}
