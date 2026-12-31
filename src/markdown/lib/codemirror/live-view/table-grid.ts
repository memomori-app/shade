import {
  EditorSelection,
  Prec,
  RangeSet,
  StateField,
  type EditorState,
  type Extension,
  type Range,
} from '@codemirror/state'
import {
  BlockWrapper,
  Decoration,
  EditorView,
  keymap,
  ViewPlugin,
  WidgetType,
  type Command,
  type DecorationSet,
  type MouseSelectionStyle,
} from '@codemirror/view'
import { getCM } from '@replit/codemirror-vim'
import {
  hidden,
  TextWidget,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { opensMenu } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { tableClipboard } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-clipboard'
import {
  fillRow,
  insertRowAt,
  deleteTable,
  tableCommands,
  editTable,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  cellRange,
  tableGuard,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-guard'
import {
  activeCell,
  cellAt,
  cellBlock,
  clampToCell,
  gridTables,
  inOneTable,
  inBlock,
  isEmptyRow,
  isUnpadded,
  placeIn,
  shownCells,
  sideOf,
  tableAt,
  type CellBlock,
  type CellPlace,
  type Table,
  type TableCell,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

const CELL_MARGIN = 24
export const SCROLL_CLASS = 'cm-live-table-scroll'
export const TABLE_CLASS = 'cm-live-table'
export const ROW_CLASS = 'cm-live-row'
export const CELL_CLASS = 'cm-live-cell'
const CLIPPED_CLASS = 'cm-live-caret-clipped'
const FIRST_CELL_CLASS = 'cm-live-cell-first'

class LineBreak extends WidgetType {
  toDOM() {
    const el = document.createElement('span')
    el.append(document.createElement('br'))
    return el
  }

  get lineBreaks() {
    return 1
  }

  ignoreEvent() {
    return false
  }
}

const emptyCell = Decoration.widget({
  widget: new TextWidget('', CELL_CLASS),
  side: 1,
})
const pipe = Decoration.replace({ widget: new TextWidget('|', '') })
const lineBreak = Decoration.replace({ widget: new LineBreak() })
const ATOM_RE = /\\\||<br\s*\/?>/gi

function wrapper(className: string, rank: number, style = '') {
  return BlockWrapper.create({
    tagName: 'div',
    attributes: { class: className, ...(style && { style }) },
    rank,
  })
}

const tableWrapper = wrapper(TABLE_CLASS, 0)

const PICKED_ATTRS = { class: 'cm-live-picks-cells' }
const NO_ATTRS = {}

type Caret = {
  active: TableCell | null
  end: number
  picked: CellBlock | null
}

type Grid = Caret & {
  tables: readonly Table[]
  decorations: DecorationSet
  atoms: DecorationSet
  cells: DecorationSet
  wrappers: RangeSet<BlockWrapper>
}

const cellMarks = new Map<string, Decoration>()

function cellMark(className: string) {
  const known = cellMarks.get(className)
  if (known) return known
  const mark = Decoration.mark({ class: className, inclusive: true })
  cellMarks.set(className, mark)
  return mark
}

function visibleEnd(cell: TableCell, head: number | null) {
  const caret =
    head !== null && head > cell.textTo && head <= cell.to ? head : cell.textTo
  return cell.textFrom === cell.textTo ? Math.min(caret + 1, cell.to) : caret
}

function readCaret(state: EditorState): Caret {
  const place = activeCell(state)
  const active = place && cellAt(place)
  return {
    active,
    end: active ? visibleEnd(active, state.selection.main.head) : -1,
    picked: cellBlock(state),
  }
}

function buildGrid(
  { doc }: EditorState,
  tables: readonly Table[],
  caret: Caret,
): Grid {
  const { active, picked } = caret
  const decorations: Range<Decoration>[] = []
  const cells: Range<Decoration>[] = []
  const atoms: Range<Decoration>[] = []
  const wrappers: Range<BlockWrapper>[] = []
  const hide = (from: number, to: number) => {
    if (from < to) decorations.push(hidden.range(from, to))
  }

  for (const table of tables) {
    const { from, to, rows, delimiter, columns, aligns, indent } = table
    let edge = from
    wrappers.push(
      wrapper(
        SCROLL_CLASS,
        1,
        indent ? `margin-inline-start: ${indent}ch` : '',
      ).range(from, to),
      tableWrapper.range(from, to),
    )
    rows.forEach((row, rowIndex) => {
      const shown = shownCells(table, row)
      const kind = rowIndex === 0 ? 'cm-live-row-head' : 'cm-live-row-body'
      decorations.push(
        Decoration.line({ class: `${ROW_CLASS} ${kind}` }).range(row.from),
      )
      shown.forEach((cell, column) => {
        const end = cell === active ? caret.end : visibleEnd(cell, null)
        const cellTo = column === shown.length - 1 ? row.to : cell.to
        const align = aligns[column]
        const classes = [
          CELL_CLASS,
          column === 0 && FIRST_CELL_CLASS,
          align && `cm-live-cell-${align}`,
          cell === active && !picked && 'cm-live-cell-active',
          picked &&
            inBlock(picked, { table, row: rowIndex, column }) &&
            'cm-live-cell-picked',
        ]
        if (isUnpadded(cell)) decorations.push(emptyCell.range(cell.innerFrom))
        else
          cells.push(
            cellMark(classes.filter(Boolean).join(' ')).range(
              cell.textFrom,
              end,
            ),
          )
        hide(cell.from, cell.textFrom)
        hide(end, cellTo)
        if (edge < cell.textFrom) atoms.push(hidden.range(edge, cell.textFrom))
        edge = end
        const text = doc.sliceString(cell.textFrom, cell.textTo)
        for (const { 0: mark, index } of text.matchAll(ATOM_RE)) {
          const at = cell.textFrom + index
          const atom = (mark === '\\|' ? pipe : lineBreak).range(
            at,
            at + mark.length,
          )
          decorations.push(atom)
          atoms.push(atom)
        }
      })
      for (let missing = shown.length; missing < columns; missing++)
        decorations.push(emptyCell.range(row.to))
    })
    hide(rows[0]!.to, delimiter.to)
    if (edge < to) atoms.push(hidden.range(edge, to))
  }

  return {
    ...caret,
    tables,
    decorations: Decoration.set(decorations, true),
    atoms: Decoration.set(atoms, true),
    cells: Decoration.set(cells, true),
    wrappers: BlockWrapper.set(wrappers, true),
  }
}

const sameBlock = (a: CellBlock | null, b: CellBlock | null) =>
  a?.top === b?.top &&
  a?.bottom === b?.bottom &&
  a?.left === b?.left &&
  a?.right === b?.right

const gridField = StateField.define<Grid>({
  create: (state) =>
    buildGrid(state, state.facet(gridTables), readCaret(state)),
  update(grid, { state }) {
    const tables = state.facet(gridTables)
    const caret = readCaret(state)
    return tables === grid.tables &&
      caret.active === grid.active &&
      caret.end === grid.end &&
      sameBlock(caret.picked, grid.picked)
      ? grid
      : buildGrid(state, tables, caret)
  },
  provide: (field) => [
    EditorView.decorations.from(field, ({ decorations }) => decorations),
    EditorView.outerDecorations.from(field, ({ cells }) => cells),
    EditorView.blockWrappers.from(field, ({ wrappers }) => wrappers),
    EditorView.atomicRanges.of((view) => view.state.field(field).atoms),
    EditorView.editorAttributes.from(field, ({ picked }) =>
      picked ? PICKED_ATTRS : NO_ATTRS,
    ),
  ],
})

export function placeOf(view: EditorView, target: EventTarget | null) {
  if (!(target instanceof Element)) return null
  const el = target.closest(`.${CELL_CLASS}`)
  const row = el?.closest(`.${ROW_CLASS}`)
  if (!el || !row || !view.contentDOM.contains(row)) return null
  const table = tableAt(view.state, view.posAtDOM(row))
  if (!table) return null
  return {
    table,
    row: placeIn(table, view.posAtDOM(row)).row,
    column: [...row.querySelectorAll(`.${CELL_CLASS}`)].indexOf(el),
  }
}

export function goToCell(view: EditorView, place: CellPlace) {
  const cell = cellAt(place)
  if (!cell || isUnpadded(cell)) {
    if (!view.state.readOnly) fillRow(view, place)
    return
  }
  view.dispatch({
    selection: { anchor: cell.textTo },
    scrollIntoView: true,
    userEvent: 'select',
  })
}

function placeBeside(
  view: EditorView,
  target: EventTarget | null,
  pos: number,
) {
  if (!(target instanceof Element) || !target.closest(`.${SCROLL_CLASS}`))
    return null
  const table = tableAt(view.state, pos)
  return table && placeIn(table, pos)
}

function cellPosition(view: EditorView, { x, y }: { x: number; y: number }) {
  const pos = view.posAtCoords({ x, y }, false)
  const target = view.root.elementFromPoint(x, y)
  const place = placeOf(view, target) ?? placeBeside(view, target, pos)
  const cell = place && cellAt(place)
  return cell ? clampToCell(cell, pos) : pos
}

function cellMouseSelection(
  view: EditorView,
  event: MouseEvent,
): MouseSelectionStyle | null {
  if (event.button !== 0 || event.altKey || opensMenu(event)) return null
  const pressed = view.posAtCoords(
    { x: event.clientX, y: event.clientY },
    false,
  )
  const place =
    placeOf(view, event.target) ?? placeBeside(view, event.target, pressed)
  const cell = place && cellAt(place)
  if (!cell) return null
  let start = view.state.selection
  let anchor = cellPosition(view, event)
  const rangeAt = (pos: number) => {
    if (event.detail === 1) return EditorSelection.cursor(pos)
    if (event.detail === 2) {
      const word = view.state.wordAt(pos)
      if (word) return word
    }
    return EditorSelection.range(cell.textFrom, cell.textTo)
  }
  return {
    get(current, extend, multiple) {
      const pos = cellPosition(view, current)
      const here = rangeAt(pos)
      const from = rangeAt(anchor)
      const tail = extend ? start.main.anchor : anchor
      const range =
        cellRange(view.state, tail, pos) ??
        (extend
          ? EditorSelection.range(tail, pos)
          : pos === anchor
            ? here
            : anchor <= pos
              ? EditorSelection.range(from.from, here.to)
              : EditorSelection.range(from.to, here.from))
      return multiple
        ? start.addRange(range)
        : EditorSelection.single(range.anchor, range.head)
    },
    update({ docChanged, changes }) {
      if (!docChanged) return
      anchor = changes.mapPos(anchor)
      start = start.map(changes)
    },
  }
}

function pressForMenu(event: MouseEvent, view: EditorView) {
  const place = placeOf(view, event.target)
  const cell = place && cellAt(place)
  if (!cell) {
    const pos = view.posAtCoords({ x: event.clientX, y: event.clientY }, false)
    if (activeCell(view.state) && !tableAt(view.state, pos))
      view.dispatch({ selection: { anchor: pos } })
    return false
  }
  const { from, to } = view.state.selection.main
  const block = cellBlock(view.state)
  const kept = block
    ? inBlock(block, place)
    : cell.from <= from && to <= cell.to
  event.preventDefault()
  view.focus()
  if (!kept) view.dispatch({ selection: { anchor: cell.textTo } })
  return true
}

const tablePointer = [
  EditorView.mouseSelectionStyle.of(cellMouseSelection),
  EditorView.domEventHandlers({
    mousedown(event, view) {
      if (opensMenu(event)) return pressForMenu(event, view)
      if (event.button !== 0) return false
      const place = placeOf(view, event.target)
      const cell = place && cellAt(place)
      if (!place || view.state.readOnly || (cell && !isUnpadded(cell)))
        return false
      fillRow(view, place)
      return true
    },
    compositionstart(_event, view) {
      const { state } = view
      const { head, empty } = state.selection.main
      const { from, text } = state.doc.lineAt(head)
      const under = state
        .facet(gridTables)
        .some((table) => table.to + 1 === from)
      if (!under || !empty || text.trim()) return false
      editTable(view, {
        changes: { from, insert: '\n' },
        selection: { anchor: from + 1 },
        userEvent: 'input',
      })
      return false
    },
    dragstart(event, view) {
      if (!cellBlock(view.state)) return false
      event.preventDefault()
      return true
    },
  }),
]

export function closestAt(view: EditorView, pos: number, className: string) {
  const { node } = view.domAtPos(pos)
  const el = node instanceof Element ? node : node.parentElement
  return el?.closest(`.${className}`)
}

const scrollToCell = EditorView.scrollHandler.of((view, range) => {
  if (range.head !== view.state.selection.main.head) return false
  const cell = view.contentDOM.querySelector('.cm-live-cell-active')
  const scroller = cell?.closest(`.${SCROLL_CLASS}`)
  if (!cell || !scroller) return false
  const shown = scroller.getBoundingClientRect()
  const { left, right } = cell.getBoundingClientRect()
  if (left < shown.left + CELL_MARGIN)
    scroller.scrollLeft += left - shown.left - CELL_MARGIN
  else if (right > shown.right - CELL_MARGIN)
    scroller.scrollLeft += Math.min(
      right - shown.right + CELL_MARGIN,
      left - shown.left - CELL_MARGIN,
    )
  return false
})

const caretFollowsScroll = ViewPlugin.define((view) => {
  let frame = 0
  const setClipped = (clipped: boolean) =>
    view.dom.classList.toggle(CLIPPED_CLASS, clipped)
  const follow = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!inOneTable(view.state)) return
      view.dispatch({ selection: view.state.selection })
      const { head, assoc } = view.state.selection.main
      const caret = view.coordsAtPos(head, assoc < 0 ? -1 : 1)
      const clip = closestAt(view, head, SCROLL_CLASS)?.getBoundingClientRect()
      setClipped(
        !!caret &&
          !!clip &&
          (caret.left < clip.left || caret.left > clip.right),
      )
    })
  }
  view.contentDOM.addEventListener('scroll', follow, {
    capture: true,
    passive: true,
  })
  return {
    update({ selectionSet, state }) {
      if (selectionSet || !inOneTable(state)) setClipped(false)
    },
    destroy() {
      cancelAnimationFrame(frame)
      setClipped(false)
      view.contentDOM.removeEventListener('scroll', follow, { capture: true })
    },
  }
})

const inNormalMode = (view: EditorView) =>
  getCM(view)?.state.vim?.insertMode === false

const inCell =
  (run: (view: EditorView, place: CellPlace) => boolean): Command =>
  (view) => {
    const { state } = view
    if (state.selection.ranges.length > 1 || inNormalMode(view)) return false
    const place = activeCell(state)
    return place !== null && inOneTable(state) && run(view, place)
  }

const editing = (run: (view: EditorView, place: CellPlace) => boolean) =>
  inCell((view, place) => !view.state.readOnly && run(view, place))

const nextCell = inCell((view, { table, row, column }) => {
  const wraps = column === table.columns - 1
  const target = { row: wraps ? row + 1 : row, column: wraps ? 0 : column + 1 }
  if (target.row < table.rows.length) goToCell(view, { table, ...target })
  else if (view.state.readOnly) return false
  else insertRowAt(view, table, target)
  return true
})

const previousCell = inCell((view, { table, row, column }) => {
  if (row === 0 && column === 0) return true
  goToCell(
    view,
    column === 0
      ? { table, row: row - 1, column: table.columns - 1 }
      : { table, row, column: column - 1 },
  )
  return true
})

function stepOut(view: EditorView, table: Table, forward: boolean) {
  const { doc, readOnly } = view.state
  const edge = forward ? table.to : table.from
  const selection = { anchor: forward ? edge + 1 : Math.max(0, edge - 1) }
  if (edge !== (forward ? doc.length : 0))
    view.dispatch({ selection, scrollIntoView: true })
  else if (!readOnly)
    editTable(view, {
      changes: { from: edge, insert: '\n' },
      selection,
      scrollIntoView: true,
      userEvent: 'input',
    })
}

const enter = editing((view, { table, row, column }) => {
  if (row + 1 < table.rows.length) {
    goToCell(view, { table, row: row + 1, column })
    return true
  }
  const last = table.rows[row]!
  const { from, to } = last
  if (row < 2 || !isEmptyRow(last)) {
    insertRowAt(view, table, { row: row + 1, column })
    return true
  }
  const atEnd = to === view.state.doc.length
  editTable(view, {
    changes: { from: from - 1, to, insert: atEnd ? '\n' : '' },
    selection: { anchor: from },
    scrollIntoView: true,
    userEvent: 'delete',
  })
  return true
})

const breakLine = editing((view) => {
  view.dispatch(view.state.replaceSelection('<br>'), {
    scrollIntoView: true,
    userEvent: 'input',
  })
  return true
})

const eraseEmpty = editing((view, { table, row, column }) => {
  if (column !== 0 || !view.state.selection.main.empty) return false
  if (row === 0) {
    if (!table.rows.every(isEmptyRow)) return false
    deleteTable(view)
    return true
  }
  const current = table.rows[row]!
  const { from, to, cells } = current
  const { head } = view.state.selection.main
  if (!isEmptyRow(current) || head > cells[0]!.textFrom) return false
  const above = table.rows[row - 1]!
  editTable(view, {
    changes: { from: from - 1, to },
    selection: { anchor: shownCells(table, above).at(-1)!.textTo },
    scrollIntoView: true,
    userEvent: 'delete',
  })
  return true
})

const moveLine = (forward: boolean) =>
  inCell((view, { table, row, column }) => {
    const { main } = view.state.selection
    const cell = cellAt({ table, row, column })!
    const caret = view.coordsAtPos(main.head, sideOf(cell, main.head))
    if (!main.empty || !caret) return false
    const { left } = view.contentDOM.getBoundingClientRect()
    const goal = main.goalColumn ?? caret.left - left

    function moveTo(target: TableCell, y: number) {
      const pos = view.posAtCoords({ x: left + goal, y }, false)
      view.dispatch({
        selection: EditorSelection.cursor(
          clampToCell(target, pos),
          undefined,
          undefined,
          goal,
        ),
        scrollIntoView: true,
        userEvent: 'select',
      })
      return true
    }

    const middle = (caret.top + caret.bottom) / 2
    const end = forward ? cell.textTo : cell.textFrom
    const edge = view.coordsAtPos(end, sideOf(cell, end))
    if (edge && (forward ? edge.top > middle : edge.bottom < middle))
      return moveTo(cell, middle + (forward ? 1 : -1) * view.defaultLineHeight)
    const target = row + (forward ? 1 : -1)
    if (target < 0 || target >= table.rows.length) {
      stepOut(view, table, forward)
      return true
    }
    const last = shownCells(table, table.rows[target]!).length - 1
    const place = { table, row: target, column: Math.min(column, last) }
    const next = cellAt(place)!
    const start = forward ? next.textFrom : next.textTo
    const near = view.coordsAtPos(start, sideOf(next, start))
    if (near && !isUnpadded(next))
      return moveTo(next, (near.top + near.bottom) / 2)
    goToCell(view, place)
    return true
  })

const cellEdge = (forward: boolean, extend: boolean) =>
  inCell((view, place) => {
    const cell = cellAt(place)!
    const { main } = view.state.selection
    const pos = forward ? cell.textTo : cell.textFrom
    if (main.head === pos && (main.empty || extend)) return true
    view.dispatch({
      selection: { anchor: extend ? main.anchor : pos, head: pos },
      scrollIntoView: true,
      userEvent: 'select',
    })
    return true
  })

const selectCell = inCell((view, place) => {
  const cell = cellAt(place)!
  const { from, to } = view.state.selection.main
  if (cell.textFrom === cell.textTo) return false
  if (from <= cell.textFrom && to >= cell.textTo) return false
  view.dispatch({
    selection: { anchor: cell.textFrom, head: cell.textTo },
    userEvent: 'select',
  })
  return true
})

const rowMover = (run: (view: EditorView) => void) =>
  editing((view) => {
    run(view)
    return true
  })

const extendBlock = (rows: number, columns: number) =>
  inCell((view, { table, row, column }) => {
    const { state } = view
    if (!cellBlock(state)) return false
    const target = { table, row: row + rows, column: column + columns }
    if (!table.rows[target.row]) return false
    const cell = target.column < 0 ? null : cellAt(target)
    if (!cell) return true
    const { anchor } = state.selection.main
    view.dispatch({
      selection:
        cellRange(state, anchor, cell.textFrom) ??
        EditorSelection.range(cell.textFrom, cell.textTo),
      scrollIntoView: true,
      userEvent: 'select',
    })
    return true
  })

const tableKeys = keymap.of([
  { key: 'Shift-ArrowUp', run: extendBlock(-1, 0) },
  { key: 'Shift-ArrowDown', run: extendBlock(1, 0) },
  { key: 'Shift-ArrowLeft', run: extendBlock(0, -1) },
  { key: 'Shift-ArrowRight', run: extendBlock(0, 1) },
  { key: 'Tab', run: nextCell, shift: previousCell },
  { key: 'Enter', run: enter, shift: breakLine },
  { key: 'Backspace', run: eraseEmpty },
  { key: 'ArrowDown', run: moveLine(true) },
  { key: 'ArrowUp', run: moveLine(false) },
  { key: 'Alt-ArrowUp', run: rowMover(tableCommands.moveRowUp) },
  { key: 'Alt-ArrowDown', run: rowMover(tableCommands.moveRowDown) },
  ...[
    { key: 'Home', mac: 'Cmd-ArrowLeft', forward: false },
    { key: 'End', mac: 'Cmd-ArrowRight', forward: true },
  ].flatMap(({ key, mac, forward }) =>
    [{ key }, { mac }].map((binding) => ({
      ...binding,
      run: cellEdge(forward, false),
      shift: cellEdge(forward, true),
    })),
  ),
  { key: 'Mod-a', run: selectCell },
])

export function tableGrid(): Extension {
  return [
    gridField,
    tableGuard,
    tableClipboard,
    tablePointer,
    Prec.high(tableKeys),
    scrollToCell,
    caretFollowsScroll,
  ]
}
