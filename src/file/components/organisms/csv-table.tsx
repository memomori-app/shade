import {
  Fragment,
  memo,
  useDeferredValue,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { defaultRangeExtractor, useVirtualizer } from '@tanstack/react-virtual'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { clsx } from 'clsx'
import { parseDelimited, type Delimiter } from '@memomori-app/charon/delimited'
import { readNumber } from '@memomori-app/shade/file/lib/csv/number'
import type { CellPlace } from '@memomori-app/shade/file/lib/csv/selection'
import {
  nextSort,
  orderAfterDelete,
  orderAfterInsert,
  shownRow,
  sortRows,
  sourceRow,
  type Sort,
} from '@memomori-app/shade/file/lib/csv/sort'
import type { CsvEditor } from '@memomori-app/shade/file/lib/csv/editor'
import { CellInput } from '@memomori-app/shade/file/components/molecules/cell-input'
import { CellMenu } from '@memomori-app/shade/file/components/molecules/cell-menu'
import {
  useCellEditing,
  type Draft,
} from '@memomori-app/shade/file/hooks/use-cell-editing'
import {
  useShownColumns,
  type ColumnSize,
  type ShownColumns,
} from '@memomori-app/shade/file/hooks/use-shown-columns'
import { useCellFind } from '@memomori-app/shade/file/hooks/use-cell-find'
import { ResizeHandle } from '@memomori-app/shade/core/components/atoms/resize-handle'
import { titleWhenCut } from '@memomori-app/shade/core/utils/title-when-cut'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { FindBar } from '@memomori-app/shade/core/components/organisms/find-bar'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

const ROW_HEIGHT = 28
const SAMPLED_ROWS = 200
const MIN_COLUMN_CH = 4
const MAX_COLUMN_CH = 40
const SORT_BUTTON_CH = 3
const BLANK_COLUMN_CH = 12
const MIN_COLUMN_WIDTH = 48
const MAX_COLUMN_WIDTH = 1200
const FOUND_CELL =
  'data-found:outline-2 data-found:-outline-offset-2 data-found:outline-selected'

type Fit = {
  rows: string[][]
  widths: (number | undefined)[]
}

export function CsvTable({
  content,
  delimiter,
  editor,
  autoFocus = false,
  find,
  endInset,
}: {
  content: string
  delimiter: Delimiter
  editor?: CsvEditor
  autoFocus?: boolean
  find?: { focusSignal: number; onClose: () => void }
  endInset?: string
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
  const cellAt = ({ row, column }: CellPlace) =>
    rows[sourceRow(sort?.order, row)]?.[column] ?? ''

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
      source: (row) => sourceRow(sort?.order, row),
      shown: (source) => shownRow(sort?.order, source),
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
  const rowNumberRef = useRef<HTMLTableCellElement | null>(null)

  const finding = useCellFind({
    open: find !== undefined,
    rows,
    order: sort?.order,
    from: selection?.anchor,
  })
  const { query, match } = finding

  useLayoutEffect(() => {
    if (query)
      scrollRef.current
        ?.querySelector('[data-found]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [finding.place])

  useLayoutEffect(() => {
    if (!editable || !autoFocus || selection) return
    const scrolled = scrollRef.current?.scrollTop ?? 0
    const first = Math.ceil(scrolled / ROW_HEIGHT) + 1
    editing.resume({ row: Math.min(first, rows.length - 1), column: 0 })
  }, [editable, autoFocus])

  const virtualizer = useVirtualizer({
    count: bodyCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 20,
    rangeExtractor: (range) => {
      const indexes = defaultRangeExtractor(range)
      const kept = [activeRow - 1, (match?.row ?? 0) - 1].filter(
        (index) => index >= 0 && index < bodyCount,
      )
      return [...new Set([...indexes, ...kept])].sort((a, b) => a - b)
    },
  })

  const rowNumberCh = Math.max(3, String(bodyCount).length + 1)
  const sizes = widths.map((ch, column): ColumnSize => {
    const px = resized[column]
    return px ? { px } : { ch: ch ?? MIN_COLUMN_CH }
  })
  const shown = useShownColumns({
    sizes,
    rowNumberCh,
    scrollRef,
    rowNumberRef,
    kept: [
      ...(selection ? [selection.anchor.column, selection.head.column] : []),
      ...(match ? [match.column] : []),
    ],
  })

  if (columnCount === 0) return <Message fill title="This table is empty." />

  const items = virtualizer.getVirtualItems()
  const after = virtualizer.getTotalSize() - (items[items.length - 1]?.end ?? 0)

  const columns = [{ ch: rowNumberCh }, ...sizes].map((size) =>
    'px' in size ? `${size.px}px` : `calc(${size.ch}ch + 1rem)`,
  )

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
        inHeader={row === 0}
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
      pickedTop: row === block.top,
      pickedBottom: row === block.bottom,
      input: row === anchor.row ? inputAt(anchor) : undefined,
      inputColumn: row === anchor.row ? anchor.column : undefined,
      head: row === head.row ? head.column : undefined,
    }
  }
  const headerEdits = editsIn(0)
  const foundIn = (row: number) =>
    match?.row === row ? match.column : undefined

  const table = (
    <table
      className={clsx(
        'w-0 table-fixed border-separate border-spacing-0',
        editable && 'cursor-text',
      )}
      role={editable ? 'grid' : undefined}
      aria-rowcount={bodyCount + 1}
      aria-colcount={columnCount + 1}
      {...editing.tableEvents}
    >
      <colgroup>
        {columns.map((width, index) => (
          <col key={index} style={{ width }} />
        ))}
      </colgroup>
      <thead className="sticky top-0 z-10 bg-surface">
        <tr aria-rowindex={1}>
          <th
            ref={rowNumberRef}
            aria-colindex={1}
            className="cursor-default border-y border-line"
            aria-label="Row"
          />
          {acrossColumns(shown, (column) => {
            const label = rows[0]?.[column] ?? ''
            const direction = sort?.column === column ? sort.direction : null
            const toggleSort = () => {
              editing.clear()
              setSort((current) => nextSort(rows, current, column))
            }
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
                aria-colindex={column + 2}
                aria-sort={
                  direction === 'asc'
                    ? 'ascending'
                    : direction === 'desc'
                      ? 'descending'
                      : undefined
                }
                {...cellEdits(headerEdits, column)}
                data-found={foundIn(0) === column || undefined}
                className={clsx(
                  FOUND_CELL,
                  'relative border-y border-l border-line p-0 text-left font-semibold',
                )}
              >
                {editable ? (
                  <div className="flex h-8 items-center gap-1 pr-1 pl-2">
                    <span
                      className="min-w-0 flex-1 truncate"
                      onMouseEnter={titleWhenCut}
                    >
                      {highlightMatch(label, [query])}
                    </span>
                    <button
                      type="button"
                      aria-label={`Sort by ${labelOf(column)}`}
                      onClick={toggleSort}
                      className={clsx(
                        'relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded hover:bg-surface-hover pointer-coarse:after:absolute pointer-coarse:after:-inset-2',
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
                      {highlightMatch(label, [query])}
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
          const source = sourceRow(sort?.order, item.index + 1)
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
                  columns={shown}
                  query={query}
                  found={foundIn(item.index + 1)}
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
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <div
        ref={scrollRef}
        className="w-full flex-1 min-h-0 overflow-auto bg-surface"
        style={{ paddingBottom: find ? undefined : endInset }}
      >
        <div
          className="relative text-sm"
          style={{ width: `calc(${columns.join(' + ')} + 1px)` }}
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
          <div className="pointer-events-none absolute inset-0 z-20 flex justify-between">
            <div className="sticky left-0 w-px bg-line" />
            <div className="sticky right-0 w-px bg-line" />
          </div>
        </div>
      </div>
      {find && (
        <div className="shrink-0 py-2" style={{ marginBottom: endInset }}>
          <FindBar
            label="Find in the table"
            defaultQuery={finding.typed}
            focusSignal={find.focusSignal}
            progress={finding.progress}
            onType={finding.search}
            onSubmit={(_, backward) => finding.step(backward ? -1 : 1)}
            onStep={finding.step}
            onClose={() => {
              finding.reset()
              editing.resume(match)
              find.onClose()
            }}
          />
        </div>
      )}
    </div>
  )
}

function acrossColumns(
  { columns, after }: ShownColumns,
  cell: (column: number) => ReactNode,
) {
  return (
    <>
      {columns.map(({ index, skipped }) => (
        <Fragment key={index}>
          {skipped > 0 && <td aria-hidden colSpan={skipped} />}
          {cell(index)}
        </Fragment>
      ))}
      {after > 0 && <td aria-hidden colSpan={after} />}
    </>
  )
}

type RowEdits = {
  pickedFrom?: number
  pickedTo?: number
  pickedTop?: boolean
  pickedBottom?: boolean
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
  style: isPicked(edits, column) ? pickedLines(edits, column) : undefined,
})

const bar = (color: string, place: string) =>
  `linear-gradient(var(--theme-${color}) 0 0) ${place} no-repeat border-box`

const pickedLines = (edits: RowEdits, column: number) => ({
  borderColor: 'transparent',
  background: [
    edits.pickedTop && bar('selected', 'top / 100% 2px'),
    edits.pickedBottom && bar('selected', 'bottom / 100% 2px'),
    edits.pickedFrom === column && bar('selected', 'left / 2px 100%'),
    edits.pickedTo === column && bar('selected', 'right / 2px 100%'),
    bar('line', 'left / 1px 100%'),
    bar('line', 'bottom / 100% 1px'),
    'var(--theme-selected-surface)',
  ]
    .filter(Boolean)
    .join(', '),
})

const Row = memo(function Row({
  cells,
  number,
  shownAt,
  columns,
  query,
  found,
  ...edits
}: RowEdits & {
  cells: string[]
  number: number
  shownAt: number
  columns: ShownColumns
  query: string
  found?: number
}) {
  return (
    <tr aria-rowindex={shownAt + 1} style={{ height: ROW_HEIGHT }}>
      <td
        aria-colindex={1}
        className="cursor-default border-b border-line px-2 text-right text-muted tabular-nums"
      >
        {number}
      </td>
      {acrossColumns(columns, (column) => {
        const value = cells[column] ?? ''
        const input = edits.inputColumn === column ? edits.input : undefined
        return (
          <td
            key={column}
            aria-colindex={column + 2}
            onMouseEnter={titleWhenCut}
            {...cellEdits(edits, column)}
            data-found={found === column || undefined}
            className={clsx(
              FOUND_CELL,
              'scroll-mt-8.5 border-b border-l border-line px-2 whitespace-nowrap',
              input ? 'relative' : 'truncate',
              isNumeric(value) && 'text-right tabular-nums',
            )}
          >
            {input ? (
              <div className="truncate">{value}</div>
            ) : (
              highlightMatch(value, [query])
            )}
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

const isNumeric = (value: string) => readNumber(value) !== null
