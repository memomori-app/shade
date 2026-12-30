import {
  Fragment,
  memo,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { defaultRangeExtractor, useVirtualizer } from '@tanstack/react-virtual'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { clsx } from 'clsx'
import { parseDelimited, type Delimiter } from '@memomori-app/charon/delimited'
import type { CellPlace } from '@memomori-app/shade/file/lib/csv/selection'
import {
  nextSort,
  orderAfterDelete,
  orderAfterInsert,
  sortRows,
  type Sort,
} from '@memomori-app/shade/file/lib/csv/sort'
import type { CsvEditor } from '@memomori-app/shade/file/lib/csv/editor'
import { CellInput } from '@memomori-app/shade/file/components/molecules/cell-input'
import { CellMenu } from '@memomori-app/shade/file/components/molecules/cell-menu'
import {
  useCellEditing,
  type Draft,
} from '@memomori-app/shade/file/hooks/use-cell-editing'
import { ResizeHandle } from '@memomori-app/shade/core/components/atoms/resize-handle'
import { titleWhenCut } from '@memomori-app/shade/core/utils/title-when-cut'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

const ROW_HEIGHT = 28
const SAMPLED_ROWS = 200
const MIN_COLUMN_CH = 4
const MAX_COLUMN_CH = 40
const SORT_BUTTON_CH = 3
const BLANK_COLUMN_CH = 12
const MIN_COLUMN_WIDTH = 48
const MAX_COLUMN_WIDTH = 1200
const PICKED_CLASS =
  'bg-[color-mix(in_srgb,var(--theme-accent)_18%,transparent)]'

type Fit = {
  rows: string[][]
  widths: (number | undefined)[]
}

export function CsvTable({
  content,
  delimiter,
  editor,
}: {
  content: string
  delimiter: Delimiter
  editor?: CsvEditor
}) {
  const deferred = useDeferredValue(content)
  const [written, setWritten] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const settled = content === written ? content : deferred
  const text = draft?.shown ?? settled
  const editable = editor !== undefined

  const { rows, columnCount } = useMemo(() => {
    const parsed = parseDelimited(text, delimiter)
    const rows = parsed.length === 0 && editable ? [['']] : parsed
    return {
      rows,
      columnCount: rows.reduce((max, row) => Math.max(max, row.length), 0),
    }
  }, [text, delimiter, editable])

  const [sort, setSort] = useState<Sort>(null)
  const bodyCount = Math.max(0, rows.length - 1)
  if (sort && sort.order.length !== bodyCount)
    setSort({ ...sort, order: sortRows(rows, sort.column, sort.direction) })
  const reorder = (order: (current: number[]) => number[]) =>
    setSort(sort && { ...sort, order: order(sort.order) })
  const sourceRow = (row: number) =>
    sort && row > 0 ? (sort.order[row - 1] ?? row) : row
  const cellAt = ({ row, column }: CellPlace) =>
    rows[sourceRow(row)]?.[column] ?? ''

  const [fit, setFit] = useState<Fit | null>(null)
  if (!fit || fit.rows !== rows || fit.widths.length !== columnCount) {
    const fitted = columnWidths(rows, columnCount, editable)
    const keeps =
      fit !== null && text === written && fit.widths.length === columnCount
    setFit({
      rows,
      widths: keeps
        ? fitted.map((width, column) => fit.widths[column] ?? width)
        : fitted,
    })
  }
  const widths = fit?.widths ?? []
  const [resized, setResized] = useState<(number | null | undefined)[]>([])

  const editing = useCellEditing({
    text,
    delimiter,
    rows: {
      count: rows.length,
      columns: columnCount,
      cell: cellAt,
      source: sourceRow,
      sorted: sort !== null,
    },
    editor,
    draft,
    setDraft,
    onWritten: setWritten,
    onRowInserted: (source, shownAt) =>
      reorder((order) =>
        shownAt === 0 ? [] : orderAfterInsert(order, source, shownAt - 1),
      ),
    onRowsDeleted: (sources) =>
      reorder((order) =>
        sources.includes(0) ? [] : orderAfterDelete(order, sources),
      ),
    onColumnsChanged: (edit) => {
      setSort(null)
      setResized((widths) => {
        const next = [...widths]
        next.length = columnCount
        edit(next)
        return next
      })
      setFit((current) => {
        if (!current) return null
        const widths = [...current.widths]
        edit(widths)
        return { ...current, widths }
      })
    },
  })
  const { selection, block } = editing
  const activeRow = selection?.anchor.row ?? 0

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const virtualizer = useVirtualizer({
    count: bodyCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 20,
    rangeExtractor: (range) => {
      const indexes = defaultRangeExtractor(range)
      const active = activeRow - 1
      return active < 0 || active >= bodyCount || indexes.includes(active)
        ? indexes
        : [...indexes, active].sort((a, b) => a - b)
    },
  })

  if (columnCount === 0) return <Message fill title="This file is empty." />

  const items = virtualizer.getVirtualItems()
  const after = virtualizer.getTotalSize() - (items[items.length - 1]?.end ?? 0)
  const rowNumberCh = Math.max(3, String(bodyCount).length + 1)

  const labelOf = (column: number) =>
    rows[0]?.[column] || `column ${column + 1}`

  const inputAt = (place: CellPlace) => {
    const { row, column } = place
    const value = cellAt(place)
    return (
      <CellInput
        key={`${row}:${column}`}
        aria-label={
          row === 0
            ? `Header, column ${column + 1}`
            : `${labelOf(column)}, row ${row}`
        }
        value={selection?.typing ? (draft?.value ?? value) : ''}
        open={selection?.typing ?? false}
        alignRight={row > 0 && isNumeric(value)}
        inputRef={editing.inputRef}
        {...editing.inputEvents}
      />
    )
  }
  const editsIn = (row: number): RowEdits => {
    if (!selection || !block || row < block.top || row > block.bottom) return {}
    const { anchor, head, typing } = selection
    return {
      pickedFrom: typing ? undefined : block.left,
      pickedTo: typing ? undefined : block.right,
      input: row === anchor.row ? inputAt(anchor) : undefined,
      inputColumn: row === anchor.row ? anchor.column : undefined,
      head: row === head.row ? head.column : undefined,
    }
  }
  const headerEdits = editsIn(0)

  const table = (
    <table
      className={clsx(
        'w-0 table-fixed border-separate border-spacing-0 text-sm',
        editable && 'cursor-text',
      )}
      role={editable ? 'grid' : undefined}
      aria-rowcount={bodyCount + 1}
      {...editing.tableEvents}
    >
      <colgroup>
        <col style={{ width: `calc(${rowNumberCh}ch + 1rem)` }} />
        {widths.map((width, column) => (
          <col
            key={column}
            style={{ width: resized[column] ?? `calc(${width}ch + 1rem)` }}
          />
        ))}
      </colgroup>
      <thead className="sticky top-0 z-10 bg-surface">
        <tr aria-rowindex={1}>
          <th
            className="cursor-default border-b border-line"
            aria-label="Row"
          />
          {Array.from({ length: columnCount }, (_, column) => {
            const label = rows[0]?.[column] ?? ''
            const direction = sort?.column === column ? sort.direction : null
            const toggleSort = () =>
              setSort((current) => nextSort(rows, current, column))
            const SortIcon =
              direction === 'asc'
                ? ArrowUp
                : direction === 'desc'
                  ? ArrowDown
                  : ArrowUpDown
            return (
              <th
                key={column}
                role="columnheader"
                aria-sort={
                  direction === 'asc'
                    ? 'ascending'
                    : direction === 'desc'
                      ? 'descending'
                      : undefined
                }
                {...cellEdits(headerEdits, column)}
                className={clsx(
                  'relative border-b border-l border-line p-0 text-left font-semibold',
                  isPicked(headerEdits, column) && PICKED_CLASS,
                )}
              >
                {editable ? (
                  <div className="flex h-8 items-center gap-1 pr-1 pl-2">
                    <span
                      className="min-w-0 flex-1 truncate"
                      onMouseEnter={titleWhenCut}
                    >
                      {label}
                    </span>
                    <button
                      type="button"
                      aria-label={`Sort by ${labelOf(column)}`}
                      onClick={toggleSort}
                      className={clsx(
                        'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded hover:bg-surface-hover',
                        !direction && 'text-faint',
                      )}
                    >
                      <SortIcon size={12} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={toggleSort}
                    className="flex w-full items-center gap-1 px-2 h-8 hover:bg-surface-hover"
                  >
                    <span className="truncate" onMouseEnter={titleWhenCut}>
                      {label}
                    </span>
                    {direction && <SortIcon size={12} className="shrink-0" />}
                  </button>
                )}
                {headerEdits.inputColumn === column && headerEdits.input}
                <ResizeHandle
                  label={`Resize ${labelOf(column)}`}
                  min={MIN_COLUMN_WIDTH}
                  max={MAX_COLUMN_WIDTH}
                  onResize={(width) =>
                    setResized((widths) => {
                      const next = [...widths]
                      next[column] = width
                      return next
                    })
                  }
                />
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>
        {items.map((item, index) => {
          const source = sourceRow(item.index + 1)
          const cells = rows[source]
          const gap = item.start - (items[index - 1]?.end ?? 0)
          return (
            cells && (
              <Fragment key={item.index}>
                {gap > 0 && <tr aria-hidden style={{ height: gap }} />}
                <Row
                  cells={cells}
                  number={source}
                  shownAt={item.index + 1}
                  columnCount={columnCount}
                  {...editsIn(item.index + 1)}
                />
              </Fragment>
            )
          )
        })}
        {after > 0 && <tr aria-hidden style={{ height: after }} />}
      </tbody>
    </table>
  )

  return (
    <div
      ref={scrollRef}
      className="w-full flex-1 min-h-0 overflow-auto bg-surface"
    >
      {editor ? (
        <CellMenu
          commands={editing.commands}
          menus={editor.menus}
          isDisabled={(command) =>
            sort !== null &&
            (command === 'moveRowUp' || command === 'moveRowDown')
          }
          inputRef={editing.inputRef}
        >
          {table}
        </CellMenu>
      ) : (
        table
      )}
    </div>
  )
}

type RowEdits = {
  pickedFrom?: number
  pickedTo?: number
  input?: ReactNode
  inputColumn?: number
  head?: number
}

const isPicked = ({ pickedFrom, pickedTo }: RowEdits, column: number) =>
  pickedFrom !== undefined &&
  pickedTo !== undefined &&
  column >= pickedFrom &&
  column <= pickedTo

const cellEdits = (edits: RowEdits, column: number) => ({
  'aria-selected': isPicked(edits, column) || undefined,
  'data-head': edits.head === column || undefined,
})

const Row = memo(function Row({
  cells,
  number,
  shownAt,
  columnCount,
  ...edits
}: RowEdits & {
  cells: string[]
  number: number
  shownAt: number
  columnCount: number
}) {
  return (
    <tr aria-rowindex={shownAt + 1} style={{ height: ROW_HEIGHT }}>
      <td className="cursor-default border-b border-line px-2 text-right text-subdued tabular-nums">
        {number}
      </td>
      {Array.from({ length: columnCount }, (_, column) => {
        const value = cells[column] ?? ''
        const input = edits.inputColumn === column ? edits.input : undefined
        return (
          <td
            key={column}
            onMouseEnter={titleWhenCut}
            {...cellEdits(edits, column)}
            className={clsx(
              'border-b border-l border-line px-2 whitespace-nowrap',
              input ? 'relative' : 'truncate',
              isNumeric(value) && 'text-right tabular-nums',
              isPicked(edits, column) && PICKED_CLASS,
            )}
          >
            {input ? <div className="truncate">{value}</div> : value}
            {input}
          </td>
        )
      })}
    </tr>
  )
})

function columnWidths(
  rows: string[][],
  columnCount: number,
  editable: boolean,
): number[] {
  const sample = rows.slice(0, SAMPLED_ROWS + 1)
  const widths: number[] = Array.from({ length: columnCount }, (_, column) =>
    editable && sample.every((row) => !row[column])
      ? BLANK_COLUMN_CH
      : MIN_COLUMN_CH,
  )
  sample.forEach((row, index) =>
    row.forEach((cell, column) => {
      widths[column] = Math.min(
        MAX_COLUMN_CH,
        Math.max(
          widths[column] ?? MIN_COLUMN_CH,
          cell.length + 2 + (editable && index === 0 ? SORT_BUTTON_CH : 0),
        ),
      )
    }),
  )
  return widths
}

function isNumeric(value: string): boolean {
  return value !== '' && Number.isFinite(Number(value.replaceAll(',', '')))
}
