import {
  EditorSelection,
  EditorState,
  Transaction,
  type SelectionRange,
  type TransactionSpec,
} from '@codemirror/state'
import {
  blankRow,
  tableEdit,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  blockCells,
  cellAt,
  cellBlock,
  clampToCell,
  escapePipes,
  gridTables,
  isEmptyRow,
  placeIn,
  readRow,
  shownCells,
  sideOf,
  tableAt,
  type CellBlock,
  type Table,
  type TableRow,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

type Edit = { from: number; to: number; insert: string }
type Fitted = { edits: Edit[]; caret: number }

const firstCell = ({ rows }: Table) => rows[0]!.cells[0]!
const lastCell = (table: Table) => shownCells(table, table.rows.at(-1)!).at(-1)!

function cellText(
  state: EditorState,
  table: Table,
  row: TableRow,
  { from, to, insert }: Edit,
): string {
  const text = insert
    .replace(/^\n+|\n+$/g, '')
    .replace(/\n+/g, '<br>')
    .replaceAll('\t', ' ')
  const next =
    state.sliceDoc(row.from, from) + text + state.sliceDoc(to, row.to)
  return readRow(next).length > Math.max(table.columns, row.cells.length)
    ? escapePipes(text)
    : text
}

const isBlankLine = ({ doc }: EditorState, pos: number) =>
  pos > doc.length || !doc.lineAt(pos).text.trim()

function coversRows(table: Table, { from, to, insert }: Edit) {
  const body = table.rows.slice(1)
  return (
    !insert &&
    body.some(
      (first) =>
        (first.from === from && body.some((last) => last.to + 1 === to)) ||
        (first.from - 1 === from && body.some((last) => last.to === to)),
    )
  )
}

function addRow(table: Table, { from }: Edit): Fitted {
  const { row } = placeIn(table, from)
  const { to } = row === 0 ? table.delimiter : table.rows[row]!
  const blank = blankRow(table)
  return {
    edits: [{ from: to, to, insert: `\n${blank}` }],
    caret: to + 1 + readRow(blank)[0]!.textFrom,
  }
}

function insertInto(
  state: EditorState,
  table: Table,
  edit: Edit,
  composing: boolean,
): Fitted {
  const place = placeIn(table, edit.from)
  const row = table.rows[place.row]!
  if (edit.insert === '|' && place.row > 0 && isEmptyRow(row)) {
    const insert = `${' '.repeat(table.indent)}|`
    return {
      edits: [{ from: row.from, to: row.to, insert }],
      caret: row.from + insert.length,
    }
  }
  const cell = cellAt(place)!
  const vacant = cell.textFrom === cell.textTo && !composing
  const narrow = vacant && cell.to - cell.innerFrom === 1
  const last = row.cells.at(-1)!
  const pos =
    row.cells.length < table.columns && edit.from > last.to
      ? edit.from
      : vacant && !narrow
        ? cell.textFrom
        : Math.min(Math.max(edit.from, cell.innerFrom), cell.to)
  const at = { from: pos, to: pos, insert: edit.insert }
  const lead = narrow && pos === cell.innerFrom ? ' ' : ''
  const insert = lead + cellText(state, table, row, at)
  return { edits: [{ ...at, insert }], caret: pos + insert.length }
}

function editBlock(
  state: EditorState,
  block: CellBlock,
  insert: string,
  composing: boolean,
): Fitted {
  const { table, top } = block
  const cells = blockCells(block)
  const corner = cells[0]!
  const { textFrom: from, textTo: to } = corner
  const cleared = cells
    .filter(
      (cell) => cell.textFrom < cell.textTo && (!insert || cell !== corner),
    )
    .map((cell) => ({ from: cell.textFrom, to: cell.textTo, insert: '' }))
  if (!insert) return { edits: cleared, caret: from }
  if (from === to) {
    const { edits, caret } = insertInto(
      state,
      table,
      { from, to, insert },
      composing,
    )
    return { edits: [...edits, ...cleared], caret }
  }
  const text = cellText(state, table, table.rows[top]!, { from, to, insert })
  return {
    edits: [{ from, to, insert: text }, ...cleared],
    caret: from + text.length,
  }
}

function editWithin(
  state: EditorState,
  table: Table,
  edit: Edit,
  head: number | null,
  composing: boolean,
): Fitted {
  if (/^\n\s*$/.test(edit.insert)) return addRow(table, edit)
  const { main } = state.selection
  const block =
    edit.from === main.from && edit.to === main.to ? cellBlock(state) : null
  if (block) return editBlock(state, block, edit.insert, composing)
  if (edit.from === edit.to) return insertInto(state, table, edit, composing)
  const only = head === null ? null : cellAt(placeIn(table, head))
  const pieces = table.rows.flatMap((row) =>
    row.cells
      .filter((cell) => !only || cell === only)
      .flatMap((cell) => {
        const inside = cell.innerFrom <= edit.from && edit.to <= cell.to
        const from = Math.max(
          edit.from,
          inside ? cell.innerFrom : cell.textFrom,
        )
        const to = Math.min(edit.to, inside ? cell.to : cell.textTo)
        return from < to ? [{ row, from, to }] : []
      }),
  )
  const [first] = pieces
  if (!first) {
    if (edit.insert)
      return insertInto(state, table, { ...edit, to: edit.from }, composing)
    return { edits: [], caret: head ?? edit.from }
  }
  const insert = cellText(state, table, first.row, {
    ...first,
    insert: edit.insert,
  })
  return {
    edits: pieces.map(({ from, to }, index) => ({
      from,
      to,
      insert: index === 0 ? insert : '',
    })),
    caret: first.from + insert.length,
  }
}

function clearAfter(state: EditorState, table: Table, to: number): Edit[] {
  const from = table.to + 1
  const last = state
    .facet(gridTables)
    .find((other) => other.from > from && other.from <= to && to < other.to)
  if (!last) return [{ from, to, insert: '' }]
  const between = { from, to: last.from - 1, insert: '' }
  const inside = { from: last.from, to, insert: '' }
  return [
    ...(between.from < between.to ? [between] : []),
    ...(inside.from < to
      ? editWithin(state, last, inside, null, false).edits
      : []),
  ]
}

function fit(tr: Transaction, edit: Edit): Fitted {
  const state = tr.startState
  const { from, to, insert } = edit
  const tables = state.facet(gridTables)
  const asIs = { edits: [edit], caret: from + insert.length }

  if (from === to) {
    const above = tables.find((table) => table.to + 1 === from)
    if (
      above &&
      tr.isUserEvent('input.type') &&
      !tr.isUserEvent('input.type.compose') &&
      isBlankLine(state, from) &&
      /^[^\s|]/.test(insert)
    )
      return {
        edits: [
          {
            ...edit,
            insert: `\n${insert}${
              isBlankLine(state, state.doc.lineAt(from).to + 1) ? '' : '\n'
            }`,
          },
        ],
        caret: asIs.caret + 1,
      }
  }

  const table = tables.find(
    (table) =>
      from <= table.to &&
      to >= table.from &&
      !(from < to && from <= table.from && table.to <= to),
  )
  if (!table || coversRows(table, edit)) return asIs

  if (from === table.to && to === from + 1 && !insert)
    return {
      edits: isBlankLine(state, to) ? [edit] : [],
      caret: lastCell(table).textTo,
    }
  if (to === table.from && from === to - 1 && !insert) {
    const joins = isBlankLine(state, from)
    return {
      edits: joins ? [edit] : [],
      caret: firstCell(table).textFrom - (joins ? 1 : 0),
    }
  }

  const { main } = state.selection
  const head = tr.isUserEvent('delete') && main.empty ? main.head : null
  const inside = editWithin(
    state,
    table,
    {
      from: Math.max(from, table.from),
      to: Math.min(to, table.to),
      insert: from < table.from ? '' : insert,
    },
    head !== null && head >= table.from && head <= table.to ? head : null,
    tr.isUserEvent('input.type.compose'),
  )
  const rest = to > table.to + 1 ? clearAfter(state, table, to) : []
  const before = from < table.from - 1 || (from < table.from && insert)
  const edits = [
    ...(before ? [{ from, to: table.from - 1, insert }] : []),
    ...inside.edits,
    ...rest,
  ]
  return { edits, caret: before ? from + insert.length : inside.caret }
}

export function cellRange(
  state: EditorState,
  anchor: number,
  head: number,
  goalColumn?: number,
) {
  const table = tableAt(state, anchor)
  if (!table || tableAt(state, head) !== table) return null
  const first = cellAt(placeIn(table, anchor))
  const last = cellAt(placeIn(table, head))
  if (!first || !last || first === last) return null
  return anchor < head
    ? EditorSelection.range(first.textFrom, last.textTo, goalColumn)
    : EditorSelection.range(first.textTo, last.textFrom, goalColumn)
}

function leavesCaretBehind(tr: Transaction) {
  const { main, ranges } = tr.newSelection
  if (!tr.isUserEvent('input.type') || tr.isUserEvent('input.type.compose'))
    return false
  let behind = false
  tr.changes.iterChanges((from, to, fromB) => {
    behind = from === to && fromB === main.head
  }, true)
  return (
    behind &&
    main.empty &&
    ranges.length === 1 &&
    tableAt(tr.startState, tr.startState.selection.main.head) !== null
  )
}

function afterCaret(tr: Transaction, text: string, toB: number) {
  if (!tr.selection || tr.isUserEvent('input.type.compose')) return ''
  const back = toB - tr.newSelection.main.head
  const most = tr.isUserEvent('input.type') ? text.length - 1 : text.length
  return back > 0 && back <= most ? text.slice(-back) : ''
}

function guardEdit(
  tr: Transaction,
): Transaction | TransactionSpec | readonly TransactionSpec[] {
  const fitted: Fitted[] = []
  let altered = false
  tr.changes.iterChanges((from, to, _fromB, toB, text) => {
    const edit = { from, to, insert: text.toString() }
    const next = fit(tr, edit)
    const [only] = next.edits
    altered ||=
      next.edits.length !== 1 ||
      only!.from !== from ||
      only!.to !== to ||
      only!.insert !== edit.insert ||
      next.caret !== from + edit.insert.length
    const after = afterCaret(tr, edit.insert, toB)
    const kept = after !== '' && next.edits[0]?.insert.endsWith(after)
    fitted.push(kept ? { ...next, caret: next.caret - after.length } : next)
  }, true)
  altered ||= leavesCaretBehind(tr)
  if (!altered) return tr
  const changes = tr.startState.changes(fitted.flatMap(({ edits }) => edits))
  let shift = 0
  const carets = fitted.map(({ edits, caret }) => {
    const pos = caret + shift
    for (const { from, to, insert } of edits)
      shift += insert.length - (to - from)
    return EditorSelection.cursor(Math.min(Math.max(pos, 0), changes.newLength))
  })
  return {
    changes,
    selection: EditorSelection.create(carets),
    effects: tr.effects,
    scrollIntoView: true,
    userEvent: tr.annotation(Transaction.userEvent),
  }
}

function snap(
  state: EditorState,
  range: SelectionRange,
  before: number,
  whole: boolean,
) {
  const { anchor, head, from, to } = range
  const table = tableAt(state, head)
  if (!table) return range

  const into = (pos: number) => {
    const { delimiter } = table
    const inDelimiter = pos >= delimiter.from && pos <= delimiter.to
    const place = placeIn(
      table,
      inDelimiter && before > pos ? table.rows[0]!.from : pos,
    )
    return clampToCell(cellAt(place)!, pos)
  }

  if (range.empty) {
    const inTable = before >= table.from && before <= table.to
    if (inTable && head === table.to && before >= lastCell(table).textTo)
      return head < state.doc.length ? EditorSelection.cursor(head + 1) : null
    if (inTable && head === table.from && before <= firstCell(table).textFrom)
      return head > 0 ? EditorSelection.cursor(head - 1) : null
    const pos = into(head)
    return pos === head
      ? range
      : EditorSelection.cursor(
          pos,
          range.assoc,
          range.bidiLevel ?? undefined,
          range.goalColumn,
        )
  }
  if (tableAt(state, anchor) !== table) return range
  if (from === table.from && to === table.to) return range
  const block = whole ? cellRange(state, anchor, head, range.goalColumn) : null
  return (
    block ?? EditorSelection.range(into(anchor), into(head), range.goalColumn)
  )
}

function guardSelection(
  tr: Transaction,
): Transaction | readonly TransactionSpec[] {
  const { startState: state, selection } = tr
  const before = state.selection.main.head
  const ranges = selection!.ranges.map(
    (range) =>
      snap(state, range, before, tr.isUserEvent('select')) ??
      state.selection.main,
  )
  if (ranges.every((range, index) => range === selection!.ranges[index]))
    return tr
  return [
    tr,
    { selection: EditorSelection.create(ranges, selection!.mainIndex) },
  ]
}

function sideInCell(tr: Transaction, head: number) {
  const inTable = tr.startState
    .facet(gridTables)
    .some(
      ({ from, to }) =>
        tr.changes.mapPos(from, -1) <= head && head <= tr.changes.mapPos(to, 1),
    )
  if (!inTable) return null
  const line = tr.newDoc.lineAt(head)
  const cell = readRow(line.text, line.from).find(
    ({ innerFrom, to }) => innerFrom <= head && head <= to,
  )
  return cell ? sideOf(cell, head) : null
}

const keepCaretInCell = EditorState.transactionFilter.of((tr) => {
  if (!tr.selection && !tr.docChanged) return tr
  if (!tr.startState.facet(gridTables).length) return tr
  const { ranges, mainIndex } = tr.newSelection
  let changed = false
  const next = ranges.map((range) => {
    const side = range.empty ? sideInCell(tr, range.head) : null
    if (side === null || side === range.assoc) return range
    changed = true
    return EditorSelection.cursor(
      range.head,
      side,
      range.bidiLevel ?? undefined,
      range.goalColumn,
    )
  })
  if (!changed) return tr
  return [
    tr,
    { selection: EditorSelection.create(next, mainIndex), sequential: true },
  ]
})

const guard = EditorState.transactionFilter.of((tr) => {
  if (tr.annotation(tableEdit) || !tr.startState.facet(gridTables).length)
    return tr
  if (!tr.docChanged) return tr.selection ? guardSelection(tr) : tr
  return ['input', 'delete', 'move.drop'].some((event) => tr.isUserEvent(event))
    ? guardEdit(tr)
    : tr
})

export const tableGuard = [keepCaretInCell, guard]
