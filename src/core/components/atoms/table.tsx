import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { rem } from '@memomori-app/shade/core/utils/rem'
import { OVERLINE_CLASS } from '@memomori-app/shade/core/components/atoms/text'

const shownFrom = {
  sm: 'hidden @md:block',
  lg: 'hidden @xl:block',
}

type TableColumn<Row> = {
  header?: string
  headerHidden?: boolean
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
      'relative',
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
    <div
      role="table"
      aria-label={label}
      className="@container -mx-2 flex flex-col"
    >
      <div
        role="row"
        className={clsx(
          'items-center gap-2 px-2 pb-2',
          OVERLINE_CLASS,
          headerFrom === 'lg' ? 'hidden @xl:flex' : 'flex',
        )}
      >
        {columns.map((column, index) => (
          <div key={index} role="columnheader" {...columnProps(column)}>
            {column.headerHidden ? (
              <span className="sr-only">{column.header}</span>
            ) : (
              column.header
            )}
          </div>
        ))}
      </div>
      {rows.map((row) => (
        <div
          key={rowKey(row)}
          role="row"
          className="flex min-h-12 items-center gap-2 rounded px-2 py-1 hover:bg-surface-hover"
        >
          {columns.map((column, index) => (
            <div key={index} role="cell" {...columnProps(column)}>
              {column.cell(row)}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
