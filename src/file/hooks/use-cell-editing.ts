import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import type { Delimiter } from '@memomori-app/charon/delimited'
import {
  copyCells,
  pastedCells,
} from '@memomori-app/shade/file/lib/csv/clipboard'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { caretAt } from '@memomori-app/shade/core/utils/caret-at'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'
import { scrollPastEdges } from '@memomori-app/shade/file/lib/csv/drag-scroll'
import {
  changeText,
  deleteColumns,
  deleteRows,
  insertColumn,
  insertRow,
  moveColumns,
  moveRows,
  moveSlice,
  placeOfChange,
  rowSpan,
  setCellIn,
  setCells,
  type TableEdit,
} from '@memomori-app/shade/file/lib/csv/edits'
import {
  followRow,
  readRows,
  type Span,
} from '@memomori-app/shade/file/lib/csv/rows'
import type {
  CellCommand,
  CsvEditor,
} from '@memomori-app/shade/file/lib/csv/editor'
import {
  blockOf,
  clamp,
  clampSelection,
  inBlock,
  range,
  same,
  type CellPlace,
  type CellSelection,
} from '@memomori-app/shade/file/lib/csv/selection'

export type Draft = { value: string; base: string; row: Span; shown: string }

type Drag = { from: CellPlace; caret: number | null; stop: () => void }

type ShownRows = {
  count: number
  columns: number
  cell: (place: CellPlace) => string
  source: (row: number) => number
  shown: (source: number) => number
  sorted: boolean
}

type CellEditingOptions = {
  text: string
  delimiter: Delimiter
  rows: ShownRows
  editor: CsvEditor | undefined
  draft: Draft | null
  setDraft: (draft: Draft | null) => void
  onWritten: (text: string) => void
  onRowInserted: (source: number, shown: number) => void
  onRowsDeleted: (sources: number[]) => void
  onColumnsChanged: (edit: <T>(columns: T[]) => void) => void
}

const cellSelection = (
  place: CellPlace,
  caret = Number.MAX_SAFE_INTEGER,
  tabbedFrom?: number,
): CellSelection => ({
  anchor: place,
  head: place,
  typing: true,
  caret,
  tabbedFrom,
})

function placeOf(target: EventTarget): CellPlace | null {
  if (!(target instanceof Element)) return null
  const cell = target.closest<HTMLTableCellElement>('[aria-colindex]')
  const row = cell?.closest('tr')?.ariaRowIndex
  return cell && row
    ? { row: Number(row) - 1, column: Number(cell.ariaColIndex) - 2 }
    : null
}

function offsetAt(
  { clientX, clientY }: MouseEvent,
  isWanted: (node: Node) => boolean,
): number | undefined {
  const caret = caretAt(clientX, clientY)
  return caret && isWanted(caret.node) ? caret.offset : undefined
}

function rowsInView(input: HTMLTextAreaElement): number {
  const row = input.closest('tr')?.offsetHeight ?? 1
  const head = input.closest('table')?.tHead?.offsetHeight ?? 0
  const view = nearestScroller(input)?.clientHeight ?? 0
  return Math.max(1, Math.floor((view - head) / row) - 1)
}

export function useCellEditing({
  text,
  delimiter,
  rows,
  editor,
  draft,
  setDraft,
  onWritten,
  onRowInserted,
  onRowsDeleted,
  onColumnsChanged,
}: CellEditingOptions) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const own = useRef(text)
  const quiet = useRef(false)
  const drag = useRef<Drag | null>(null)
  const [stored, setSelection] = useState<CellSelection | null>(null)
  const selection =
    stored && editor ? clampSelection(stored, rows.count, rows.columns) : null
  const block = selection && blockOf(selection)
  const placed = useRef<CellSelection | null>(null)
  const heldCaret =
    own.current !== text && document.activeElement === inputRef.current
      ? inputRef.current?.selectionStart
      : undefined

  const rowsMoved = (before: string, after: readonly unknown[]) =>
    rows.sorted && readRows(before, delimiter).length !== after.length

  useLayoutEffect(() => {
    const before = own.current
    own.current = text
    if (!stored || before === text) return
    if (rows.sorted) {
      if (rowsMoved(before, readRows(text, delimiter))) setSelection(null)
      return
    }
    const follow = (place: CellPlace) => ({
      ...place,
      row: followRow(before, text, delimiter, place.row),
    })
    const anchor = follow(stored.anchor)
    const head = follow(stored.head)
    if (same(anchor, stored.anchor) && same(head, stored.head)) return
    const isIdle = placed.current === stored
    quiet.current = isIdle && heldCaret === undefined
    setSelection({
      ...stored,
      anchor,
      head,
      caret: isIdle ? heldCaret : stored.caret,
    })
  }, [text])

  useLayoutEffect(() => {
    placed.current = stored
    const input = inputRef.current
    const stays = quiet.current
    quiet.current = false
    if (!stored || !input || stays) return
    if (document.activeElement !== input) input.focus({ preventScroll: true })
    if (stored.caret !== undefined)
      input.setSelectionRange(stored.caret, stored.caret)
    const { anchor, head } = stored
    const shown = same(anchor, head)
      ? input
      : input.closest('table')?.querySelector('[data-head]')
    if (!shown || stored.whole === 'table') return
    const scroller = stored.whole && nearestScroller(shown)
    const left = scroller ? scroller.scrollLeft : 0
    shown.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (scroller) scroller.scrollLeft = left
  }, [stored])

  const select = (next: CellSelection | null) => {
    setDraft(null)
    setSelection(next)
  }

  const edit = (change: TableEdit) => {
    if (!editor) return
    const base = draft?.base ?? text
    const changes = change(base, delimiter)
    own.current = changeText(base, changes)
    onWritten(editor.write(base, changes))
    setDraft(null)
  }

  const editCells = (
    cells: readonly (readonly string[])[],
    { row, column }: CellPlace,
  ) =>
    edit(
      setCells(
        cells.flatMap((values, down) =>
          values.map((value, across) => ({
            row: row + down < rows.count ? rows.source(row + down) : row + down,
            column: column + across,
            value,
          })),
        ),
      ),
    )

  const fill = (value: string) => {
    if (!block) return
    const { top, bottom, left, right } = block
    editCells(
      range(top, bottom).map(() => range(left, right).map(() => value)),
      { row: top, column: left },
    )
  }

  const addRow = (at: number, column: number, tabbedFrom?: number) => {
    const source =
      at === 0 ? 0 : at < rows.count ? rows.source(at - 1) + 1 : rows.count
    edit(insertRow(source))
    onRowInserted(source, at)
    setSelection(cellSelection({ row: at, column }, undefined, tabbedFrom))
  }

  const removeRows = (top: number, bottom: number, column: number) => {
    const sources = range(top, bottom).map(rows.source)
    edit(deleteRows(sources))
    onRowsDeleted(sources)
    setSelection(cellSelection({ row: top, column }))
  }

  const type = (value: string) => {
    if (!editor || !selection) return
    const { anchor } = selection
    const row = rows.source(anchor.row)
    const { column } = anchor
    const before = draft?.base ?? text
    const changes = draft
      ? setCellIn(before, delimiter, draft.row, column, value)
      : setCells([{ row, column, value }])(before, delimiter)
    onWritten(editor.write(before, changes, { typing: true, newStep: !draft }))
    const base = changeText(before, changes)
    own.current = base
    setDraft({
      value,
      base,
      row: draft
        ? { ...draft.row, to: draft.row.to + base.length - before.length }
        : rowSpan(base, delimiter, row),
      shown: text,
    })
    if (!selection.typing) setSelection({ anchor, head: anchor, typing: true })
  }

  const shiftSelection = (row: number, column: number) => {
    if (!selection) return
    const shift = (place: CellPlace) => ({
      row: place.row + row,
      column: place.column + column,
    })
    setSelection({
      ...selection,
      anchor: shift(selection.anchor),
      head: shift(selection.head),
      caret: inputRef.current?.selectionStart,
    })
  }

  const moveBlockRows = (by: number) => {
    if (!block || rows.sorted) return
    if (block.top + by < 0 || block.bottom + by >= rows.count) return
    edit(moveRows(block.top, block.bottom, by))
    shiftSelection(by, 0)
  }

  const moveBlockColumns = (by: number) => {
    if (!block) return
    const { left, right } = block
    if (left + by < 0 || right + by >= rows.columns) return
    edit(moveColumns(left, right, by))
    onColumnsChanged((columns) => moveSlice(columns, left, right, by))
    shiftSelection(0, by)
  }

  const addColumn = (at: number, tabbedFrom?: number) => {
    if (!block) return
    edit(insertColumn(at))
    onColumnsChanged((columns) => {
      columns.splice(at, 0, undefined as never)
    })
    setSelection(
      cellSelection({ row: block.top, column: at }, undefined, tabbedFrom),
    )
  }

  const removeColumns = () => {
    if (!block) return
    const { top, left, right } = block
    edit(deleteColumns(left, right))
    onColumnsChanged((columns) => {
      columns.splice(left, right - left + 1)
    })
    setSelection(cellSelection({ row: top, column: left }))
  }

  const commands: Record<CellCommand, () => void> = {
    insertRowAbove: () => void (block && addRow(block.top, block.left)),
    insertRowBelow: () => void (block && addRow(block.bottom + 1, block.left)),
    moveRowUp: () => moveBlockRows(-1),
    moveRowDown: () => moveBlockRows(1),
    deleteRow: () =>
      void (block && removeRows(block.top, block.bottom, block.left)),
    insertColumnLeft: () => void (block && addColumn(block.left)),
    insertColumnRight: () => void (block && addColumn(block.right + 1)),
    moveColumnLeft: () => moveBlockColumns(-1),
    moveColumnRight: () => moveBlockColumns(1),
    deleteColumn: removeColumns,
  }

  const goTo = (place: CellPlace, caret?: number, tabbedFrom?: number) => {
    if (place.row < 0 || place.row >= rows.count) return
    if (place.column < 0 || place.column >= rows.columns) return
    select(cellSelection(place, caret, tabbedFrom))
  }

  const nextCell = ({ row, column }: CellPlace) => {
    const from = selection?.tabbedFrom ?? column
    if (column + 1 < rows.columns)
      goTo({ row, column: column + 1 }, undefined, from)
    else if (row + 1 < rows.count)
      goTo({ row: row + 1, column: 0 }, undefined, 0)
    else if (row === 0 && (draft?.value ?? rows.cell({ row, column })))
      addColumn(column + 1, from)
    else addRow(row + 1, 0, 0)
  }

  const previousCell = ({ row, column }: CellPlace) =>
    column > 0
      ? goTo({ row, column: column - 1 }, undefined, selection?.tabbedFrom)
      : goTo({ row: row - 1, column: rows.columns - 1 })

  const nextRow = ({ row, column: at }: CellPlace) => {
    const column = Math.min(at, selection?.tabbedFrom ?? at)
    if (row + 1 < rows.count) return goTo({ row: row + 1, column })
    const isEmpty = range(0, rows.columns - 1).every(
      (at) => rows.cell({ row, column: at }) === '',
    )
    if (row < 2 || !isEmpty || draft?.value) return addRow(row + 1, column)
    removeRows(row, row, column)
    setSelection(null)
    inputRef.current?.blur()
  }

  const selectAll = () =>
    select({
      anchor: { row: 0, column: 0 },
      head: { row: rows.count - 1, column: rows.columns - 1 },
      typing: false,
      whole: 'table',
    })

  const targetOf = (
    key: string,
    toEdge: boolean,
    { row, column }: CellPlace,
  ): CellPlace | null => {
    const by = toEdge ? Infinity : 1
    const moved = {
      ArrowUp: { row: row - by, column },
      ArrowDown: { row: row + by, column },
      ArrowLeft: { row, column: column - by },
      ArrowRight: { row, column: column + by },
      Home: { row: toEdge ? 0 : row, column: 0 },
      End: { row: toEdge ? Infinity : row, column: Infinity },
    }[key]
    return moved
      ? {
          row: clamp(moved.row, rows.count),
          column: clamp(moved.column, rows.columns),
        }
      : null
  }

  const moveLine = (
    event: KeyboardEvent<HTMLTextAreaElement>,
    { row, column }: CellPlace,
    by: number,
  ) => {
    const { selectionStart, selectionEnd, value } = event.currentTarget
    const crossed =
      by < 0 ? value.slice(0, selectionStart) : value.slice(selectionEnd)
    if (crossed.includes('\n')) return
    event.preventDefault()
    const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1
    goTo({ row: row + by, column }, selectionStart - lineStart)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!selection || !editor) return
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const { anchor, head, typing, whole } = selection
    const { key, shiftKey, altKey } = event
    const mod = event.metaKey || event.ctrlKey
    const input = event.currentTarget
    const handle = (run: () => void) => {
      event.preventDefault()
      run()
    }

    const step = (run: () => string | undefined) =>
      handle(() => {
        const before = draft?.base ?? text
        setDraft(null)
        const next = run()
        if (next === undefined) return
        own.current = next
        onWritten(next)
        if (next === before) return
        const nextRows = readRows(next, delimiter)
        if (rowsMoved(before, nextRows)) return setSelection(null)
        const { row, column } = placeOfChange(before, next, nextRows)
        setSelection(cellSelection({ row: rows.shown(row), column }))
      })

    if (editor.matchesShortcut(event.nativeEvent, 'undo'))
      return step(editor.undo)
    if (editor.matchesShortcut(event.nativeEvent, 'redo'))
      return step(editor.redo)
    if (mod && !altKey && key.toLowerCase() === 'y') return step(editor.redo)
    if (altKey && !mod && !shiftKey && key === 'ArrowUp')
      return handle(commands.moveRowUp)
    if (altKey && !mod && !shiftKey && key === 'ArrowDown')
      return handle(commands.moveRowDown)
    if (key === 'Tab' && !mod && !altKey)
      return handle(() => (shiftKey ? previousCell(anchor) : nextCell(anchor)))
    if (key === 'Escape')
      return handle(() => {
        if (typing) return select({ anchor, head: anchor, typing: false })
        select(null)
        input.blur()
      })
    if (mod && !altKey && !shiftKey && key.toLowerCase() === 'a') {
      const whole =
        input.selectionStart === 0 && input.selectionEnd === input.value.length
      return whole ? handle(selectAll) : undefined
    }

    const extendTo = (to: CellPlace, whole?: CellSelection['whole']) =>
      select({
        anchor,
        head: to,
        typing: false,
        whole: whole === 'rows' ? whole : undefined,
      })

    const jump = (row: number, column = anchor.column) =>
      handle(() => goTo({ row: clamp(row, rows.count), column }))
    if (!shiftKey && !altKey) {
      const last = rows.columns - 1
      if (mod && key === 'Home') return jump(0, 0)
      if (mod && key === 'End') return jump(rows.count, last)
      if (typing && mod && key === 'ArrowUp') return jump(0)
      if (typing && mod && key === 'ArrowDown') return jump(rows.count)
      if (!mod && key === 'PageUp') return jump(head.row - rowsInView(input))
      if (!mod && key === 'PageDown') return jump(head.row + rowsInView(input))
    }

    if (!typing) {
      if (key === 'Enter' || key === 'F2') return handle(() => goTo(anchor))
      if (key === 'Backspace' || key === 'Delete') return handle(() => fill(''))
      if (altKey) return
      const from = whole === 'table' && !shiftKey ? anchor : head
      const to = targetOf(key, mod, from)
      if (!to) return
      return handle(() => {
        if (shiftKey) extendTo(to, to.row !== head.row ? whole : undefined)
        else goTo(to)
      })
    }

    if (shiftKey && !mod && !altKey) {
      const to = targetOf(key, false, anchor)
      if (!to || key === 'Home' || key === 'End' || same(to, anchor)) return
      const { selectionStart, selectionEnd, selectionDirection, value } = input
      const isBefore = key === 'ArrowUp' || key === 'ArrowLeft'
      const caret =
        selectionDirection === 'backward' ? selectionStart : selectionEnd
      if (caret === (isBefore ? 0 : value.length)) handle(() => extendTo(to))
      return
    }
    if (mod || altKey || shiftKey) return
    const { selectionStart, selectionEnd, value } = input
    const collapsed = selectionStart === selectionEnd
    switch (key) {
      case 'Enter':
        return handle(() => nextRow(anchor))
      case 'ArrowUp':
        return moveLine(event, anchor, -1)
      case 'ArrowDown':
        return moveLine(event, anchor, 1)
      case 'ArrowLeft':
        if (collapsed && selectionStart === 0)
          handle(() => goTo({ ...anchor, column: anchor.column - 1 }))
        return
      case 'ArrowRight':
        if (collapsed && selectionStart === value.length)
          handle(() => goTo({ ...anchor, column: anchor.column + 1 }, 0))
        return
    }
  }

  const copy = (event: ClipboardEvent) => {
    if (!block || selection?.typing) return false
    event.preventDefault()
    copyCells(
      event.clipboardData,
      range(block.top, block.bottom).map((row) =>
        range(block.left, block.right).map((column) =>
          rows.cell({ row, column }),
        ),
      ),
    )
    return true
  }

  const onPaste = (event: ClipboardEvent) => {
    if (!block || !selection) return
    const isEmpty = (draft?.value ?? rows.cell(selection.anchor)) === ''
    const cells = pastedCells(event.clipboardData, isEmpty || !selection.typing)
    const start = { row: block.top, column: block.left }
    if (cells) {
      event.preventDefault()
      editCells(cells, start)
      const width = cells.reduce(
        (widest, row) => Math.max(widest, row.length),
        1,
      )
      setSelection({
        anchor: start,
        head: {
          row: start.row + cells.length - 1,
          column: start.column + width - 1,
        },
        typing: false,
      })
    } else if (!selection.typing) {
      event.preventDefault()
      fill(event.clipboardData.getData('text/plain'))
    }
  }

  const selectTo = (from: CellPlace, to: CellPlace) => {
    const isRows = from.column < 0
    select({
      anchor: { row: from.row, column: Math.max(0, from.column) },
      head: {
        row: to.row,
        column: isRows ? rows.columns - 1 : Math.max(0, to.column),
      },
      typing: false,
      whole: isRows ? 'rows' : undefined,
    })
  }

  const dragTo = (target: EventTarget | null) => {
    const from = drag.current?.from
    const place = target && placeOf(target)
    if (!from || !place) return
    const { head } = selection ?? {}
    if (from.column < 0 ? head?.row === place.row : head && same(head, place))
      return
    selectTo(from, place)
  }

  const dragText = (event: MouseEvent) => {
    const input = inputRef.current
    const from = drag.current?.caret ?? null
    if (!input || from === null || event.target !== input) return false
    const to = offsetAt(event, (node) => node === input)
    if (to === undefined) return true
    input.setSelectionRange(
      Math.min(from, to),
      Math.max(from, to),
      to < from ? 'backward' : 'forward',
    )
    return true
  }

  const dragToLatest = useLatest(dragTo)
  useEffect(() => () => drag.current?.stop(), [])

  const pressedAway = useRef(false)
  const editable = editor !== undefined
  useEffect(() => {
    if (!editable) return
    const press = ({ target }: globalThis.MouseEvent) => {
      const table = inputRef.current?.closest('table')
      pressedAway.current =
        !!table && target instanceof Node && !table.contains(target)
    }
    const release = () => {
      pressedAway.current = false
    }
    window.addEventListener('mousedown', press, true)
    window.addEventListener('mouseup', release, true)
    return () => {
      window.removeEventListener('mousedown', press, true)
      window.removeEventListener('mouseup', release, true)
    }
  }, [editable])

  const startDrag = (
    from: CellPlace,
    table: HTMLTableElement,
    caret: number | null = null,
  ) => {
    drag.current?.stop()
    const scroller = nearestScroller(table)
    const stopScrolling =
      scroller &&
      scrollPastEdges(scroller, table, (target) => dragToLatest.current(target))
    const stop = () => {
      stopScrolling?.()
      window.removeEventListener('mouseup', stop)
      drag.current = null
    }
    window.addEventListener('mouseup', stop)
    drag.current = { from, caret, stop }
  }

  const tableEvents = {
    onMouseDown(event: MouseEvent<HTMLTableElement>) {
      if (event.button !== 0 || !(event.target instanceof Element)) return
      if (event.target.closest('button, [role="separator"]')) return
      const place = placeOf(event.target)
      if (!place) return
      const isRow = place.column < 0
      if (isRow && place.row === 0 && !event.shiftKey) {
        event.preventDefault()
        return selectAll()
      }
      const extended = event.shiftKey ? selection?.anchor : undefined
      if (isRow || (extended && !same(extended, place))) {
        event.preventDefault()
        const from = {
          row: extended?.row ?? place.row,
          column: isRow ? -1 : (extended?.column ?? 0),
        }
        selectTo(from, place)
        startDrag(from, event.currentTarget)
        return
      }
      if (event.target === inputRef.current)
        return startDrag(place, event.currentTarget)
      event.preventDefault()
      const caret = offsetAt(event, (node) => node.nodeType === Node.TEXT_NODE)
      startDrag(place, event.currentTarget, caret ?? rows.cell(place).length)
      goTo(place, caret)
    },
    onMouseMove(event: MouseEvent) {
      if (event.buttons !== 1) drag.current?.stop()
      else if (!dragText(event)) dragTo(event.target)
    },
    onContextMenu(event: MouseEvent) {
      const place = placeOf(event.target)
      if (!place) return
      const row = { ...place, column: Math.max(0, place.column) }
      if (!block || !inBlock(block, row))
        select({ anchor: row, head: row, typing: false })
    },
  }

  return {
    inputRef,
    selection,
    block,
    commands,
    clear: () => select(null),
    resume: (place?: CellPlace) => {
      const back = place ?? selection?.anchor
      if (editor && back) select(cellSelection(back))
    },
    tableEvents: editor ? tableEvents : undefined,
    inputEvents: {
      onType: type,
      onKeyDown,
      onBlur: () => (pressedAway.current ? select(null) : setDraft(null)),
      onCopy: (event: ClipboardEvent) => void copy(event),
      onCut: (event: ClipboardEvent) => {
        if (copy(event)) fill('')
      },
      onPaste,
    },
  }
}
