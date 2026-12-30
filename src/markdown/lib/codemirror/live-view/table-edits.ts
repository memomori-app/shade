import {
  Annotation,
  type EditorState,
  type TransactionSpec,
} from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import {
  activeCell,
  readRow,
  rowEdges,
  selectedBlock,
  tableAt,
  type Align,
  type CellBlock,
  type CellPlace,
  type Table,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export const tableEdit = Annotation.define<boolean>()

const BLANK_CELL = '  '
const DELIMITER_CELL = ' --- '
const ALIGN_MARKS: Record<Exclude<Align, null>, string> = {
  left: ' :-- ',
  center: ' :-: ',
  right: ' --: ',
}

export const blankRow = ({ columns, indent }: Table) =>
  `${' '.repeat(indent)}|${`${BLANK_CELL}|`.repeat(columns)}`

export function editTable(view: EditorView, spec: TransactionSpec) {
  view.dispatch({ ...spec, annotations: tableEdit.of(true) })
}

export function startBelowTable(view: EditorView) {
  const { state } = view
  const table = tableAt(state, state.selection.main.head)
  if (!table) return
  editTable(view, {
    changes: { from: table.to, insert: '\n\n' },
    selection: { anchor: table.to + 2 },
    userEvent: 'input',
  })
}

type Source = { rows: string[]; delimiter: string }

function sourceOf({ doc }: EditorState, table: Table): Source {
  return {
    rows: table.rows.map(({ from, to }) => doc.sliceString(from, to)),
    delimiter: doc.sliceString(table.delimiter.from, table.delimiter.to),
  }
}

const linesOf = ({ rows: [header, ...body], delimiter }: Source) => [
  header!,
  delimiter,
  ...body,
]

function rewrite(
  view: EditorView,
  table: Table,
  source: Source,
  to: Place,
  { userEvent = 'input', from }: { userEvent?: string; from?: Place } = {},
) {
  const lines = linesOf(source)
  const cellOf = ({ row, column }: Place) => {
    const index = row && row + 1
    const start = lines
      .slice(0, index)
      .reduce((pos, line) => pos + line.length + 1, table.from)
    return readRow(lines[index]!, start)[column]!
  }
  const head = cellOf(to).textTo
  const before = view.state.sliceDoc(table.from, table.to)
  const after = lines.join('\n')
  const shorter = Math.min(before.length, after.length)
  let same = 0
  while (same < shorter && before[same] === after[same]) same++
  let tail = 0
  while (tail < shorter - same && before.at(-1 - tail) === after.at(-1 - tail))
    tail++
  editTable(view, {
    changes: {
      from: table.from + same,
      to: table.to - tail,
      insert: after.slice(same, after.length - tail),
    },
    selection: { anchor: from ? cellOf(from).textFrom : head, head },
    scrollIntoView: true,
    userEvent,
  })
  view.focus()
}

type Place = Pick<CellPlace, 'row' | 'column'>

const onTable =
  (edit: (view: EditorView, block: CellPlace & CellBlock) => void) =>
  (view: EditorView) => {
    const place = activeCell(view.state)
    const block = selectedBlock(view.state)
    if (place && block && !view.state.readOnly)
      edit(view, { ...place, ...block })
  }

function editCells(
  line: string,
  columns: number,
  blank: string,
  edit?: (cells: string[]) => void,
): string {
  const indent = /^\s*/.exec(line)![0]
  const edges = rowEdges(line)
  const cells = readRow(line).map(({ innerFrom, to }) =>
    innerFrom === to ? blank : line.slice(innerFrom, to),
  )
  if (edges[0] === -1) cells[0] = ` ${cells[0]!.trimStart()}`
  while (cells.length < columns) cells.push(blank)
  edit?.(cells)
  return `${indent}|${cells.join('|')}|`
}

function rewriteColumns(
  view: EditorView,
  table: Table,
  place: Place,
  edit: (cells: string[], blank: string) => void,
  from?: Place,
) {
  const { rows, delimiter } = sourceOf(view.state, table)
  const change = (line: string, blank: string) =>
    editCells(line, table.columns, blank, (cells) => edit(cells, blank))
  rewrite(
    view,
    table,
    {
      rows: rows.map((row) => change(row, BLANK_CELL)),
      delimiter: change(delimiter, DELIMITER_CELL),
    },
    place,
    { from },
  )
}

export function insertColumnAt(view: EditorView, table: Table, place: Place) {
  rewriteColumns(view, table, place, (cells, blank) => {
    cells.splice(place.column, 0, blank)
  })
}

export function insertRowAt(view: EditorView, table: Table, place: Place) {
  const source = sourceOf(view.state, table)
  source.rows.splice(place.row, 0, blankRow(table))
  rewrite(view, table, source, place)
}

export function fillRow(view: EditorView, { table, row, column }: CellPlace) {
  const source = sourceOf(view.state, table)
  source.rows[row] = editCells(source.rows[row]!, table.columns, BLANK_CELL)
  rewrite(view, table, source, { row, column })
}

export function fillCells(
  view: EditorView,
  { table, row, column }: CellPlace,
  cells: readonly (readonly string[])[],
) {
  const columns = Math.max(
    table.columns,
    ...cells.map((texts) => column + texts.length),
  )
  const { rows, delimiter } = sourceOf(view.state, table)
  while (rows.length < row + cells.length) rows.push(blankRow(table))
  const last = row + cells.length - 1
  const source = {
    rows: rows.map((line, index) => {
      const texts = cells[index - row] ?? []
      if (index !== 0 && texts.length === 0) return line
      return editCells(line, columns, BLANK_CELL, (into) => {
        texts.forEach((text, offset) => {
          into[column + offset] = text ? ` ${text} ` : BLANK_CELL
        })
      })
    }),
    delimiter: editCells(delimiter, columns, DELIMITER_CELL),
  }
  rewrite(
    view,
    table,
    source,
    { row: last, column: column + Math.max(1, cells.at(-1)!.length) - 1 },
    { userEvent: 'input.paste' },
  )
}

const insertRow = (below: boolean) =>
  onTable((view, { table, top, bottom, column }) =>
    insertRowAt(view, table, { row: below ? bottom + 1 : top, column }),
  )

const isMany = ({ top, bottom, left, right }: CellBlock) =>
  top !== bottom || left !== right

const moveRow = (offset: number) =>
  onTable((view, block) => {
    const { table, top, bottom, left, right } = block
    const first = top + offset
    const last = bottom + offset
    if (first < 0 || last >= table.rows.length) return
    const source = sourceOf(view.state, table)
    const moved = source.rows.splice(top, bottom - top + 1)
    source.rows.splice(first, 0, ...moved)
    rewrite(
      view,
      table,
      withFullRows(source, table, first, last),
      { row: last, column: right },
      { from: isMany(block) ? { row: first, column: left } : undefined },
    )
  })

function withFullRows(
  source: Source,
  { columns }: Table,
  first: number,
  last = first,
): Source {
  const rows = source.rows.map((line, index) =>
    index === 0 || (first <= index && index <= last)
      ? editCells(line, columns, BLANK_CELL, (cells) => {
          cells.length = columns
        })
      : line,
  )
  return { ...source, rows }
}

const insertColumn = (after: boolean) =>
  onTable((view, { table, row, left, right }) =>
    insertColumnAt(view, table, { row, column: after ? right + 1 : left }),
  )

const moveColumn = (offset: number) =>
  onTable((view, block) => {
    const { table, top, bottom, left, right } = block
    const first = left + offset
    const last = right + offset
    if (first < 0 || last >= table.columns) return
    rewriteColumns(
      view,
      table,
      { row: bottom, column: last },
      (cells) => {
        const moved = cells.splice(left, right - left + 1)
        cells.splice(first, 0, ...moved)
      },
      isMany(block) ? { row: top, column: first } : undefined,
    )
  })

export const deleteTable = onTable((view, { table }) => {
  editTable(view, {
    changes: { from: table.from, to: table.to },
    selection: { anchor: table.from },
    scrollIntoView: true,
    userEvent: 'delete',
  })
  view.focus()
})

const deleteRow = onTable((view, { table, top, bottom, column }) => {
  const count = bottom - top + 1
  if (count === table.rows.length) return deleteTable(view)
  const source = sourceOf(view.state, table)
  source.rows.splice(top, count)
  const row = Math.min(top, source.rows.length - 1)
  rewrite(view, table, withFullRows(source, table, row), { row, column })
})

const deleteColumn = onTable((view, { table, row, left, right }) => {
  const count = right - left + 1
  if (count === table.columns) return deleteTable(view)
  const column = Math.min(left, table.columns - count - 1)
  rewriteColumns(view, table, { row, column }, (cells) => {
    cells.splice(left, count)
  })
})

const alignColumn = (align: Exclude<Align, null>) =>
  onTable((view, { table, left, right }) => {
    const { from, to } = table.delimiter
    const picked = table.aligns.slice(left, right + 1)
    const mark = picked.every((current) => current === align)
      ? DELIMITER_CELL
      : ALIGN_MARKS[align]
    editTable(view, {
      changes: {
        from,
        to,
        insert: editCells(
          view.state.sliceDoc(from, to),
          table.columns,
          DELIMITER_CELL,
          (cells) => cells.fill(mark, left, right + 1),
        ),
      },
      userEvent: 'input',
    })
    view.focus()
  })

export const tableCommands = {
  insertRowAbove: insertRow(false),
  insertRowBelow: insertRow(true),
  moveRowUp: moveRow(-1),
  moveRowDown: moveRow(1),
  deleteRow,
  insertColumnLeft: insertColumn(false),
  insertColumnRight: insertColumn(true),
  moveColumnLeft: moveColumn(-1),
  moveColumnRight: moveColumn(1),
  alignLeft: alignColumn('left'),
  alignCenter: alignColumn('center'),
  alignRight: alignColumn('right'),
  deleteColumn,
}
