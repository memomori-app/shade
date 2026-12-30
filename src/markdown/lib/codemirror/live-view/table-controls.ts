import { ViewPlugin, type ViewUpdate } from '@codemirror/view'
import {
  insertColumnAt,
  insertRowAt,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  CELL_CLASS,
  closestAt,
  goToCell,
  placeOf,
  ROW_CLASS,
  SCROLL_CLASS,
  TABLE_CLASS,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import {
  activeCell,
  gridTables,
  selectedBlock,
  type CellPlace,
  type Table,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

import {
  ADD_WIDTH,
  HANDLE_GAP,
  ROW_HANDLE,
  TIGHT_HANDLE,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/theme'

type TableAxis = 'row' | 'column'
export type TableMenuRequest = { axis: TableAxis; anchor: DOMRect }
export type OpenTableMenu = (request: TableMenuRequest) => void

type Shown = { from: number; row: number; column: number }
type Box = { left: number; top: number; width: number; height: number }

const REACH = 28
const ADD_GAP = 10
const svg = (path: string) =>
  `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">${path}</svg>`
const PLUS = svg('<path d="M12 5v14M5 12h14"/>')
const DOTS = {
  row: svg('<path d="M12 5h.01M12 12h.01M12 19h.01"/>'),
  column: svg('<path d="M5 12h.01M12 12h.01M19 12h.01"/>'),
}

const shownAt = ({ table, row, column }: CellPlace): Shown => ({
  from: table.from,
  row,
  column,
})

function clipLeft(el: Element | null): number {
  for (let at = el; at && at !== document.body; at = at.parentElement)
    if (getComputedStyle(at).overflowX !== 'visible')
      return Math.max(at.getBoundingClientRect().left, 0)
  return 0
}

export function tableControls(openMenu?: OpenTableMenu) {
  return ViewPlugin.define((view) => {
    const layer = document.createElement('div')
    layer.className = 'cm-live-table-controls'
    layer.contentEditable = 'false'
    let hovered: Shown | null = null
    let placed: Shown | null = null

    function control(
      name: string,
      label: string,
      html: string,
      run: () => void,
    ) {
      const button = document.createElement('button')
      button.type = 'button'
      button.tabIndex = -1
      button.className = `cm-live-table-control cm-live-table-${name}`
      button.setAttribute('aria-label', label)
      button.title = label
      button.innerHTML = html
      button.addEventListener('mousedown', (event) => event.preventDefault())
      button.addEventListener('click', run)
      layer.append(button)
      return button
    }

    function currentTable(): Table | undefined {
      return view.state
        .facet(gridTables)
        .find((table) => table.from === placed?.from)
    }

    function choose(axis: TableAxis, button: HTMLElement) {
      const table = currentTable()
      if (!table || !placed) return
      const anchor = button.getBoundingClientRect()
      const block = selectedBlock(view.state)
      const keeps =
        block?.table === table &&
        (axis === 'row'
          ? block.top <= placed.row && placed.row <= block.bottom
          : block.left <= placed.column && placed.column <= block.right)
      if (!keeps)
        goToCell(view, { table, row: placed.row, column: placed.column })
      openMenu?.({ axis, anchor })
    }

    function addColumn() {
      const table = currentTable()
      if (!table || !placed) return
      const active = activeCell(view.state)
      insertColumnAt(view, table, {
        row: active?.table === table ? active.row : 0,
        column: table.columns,
      })
    }

    function addRow() {
      const table = currentTable()
      if (table) insertRowAt(view, table, { row: table.rows.length, column: 0 })
    }

    const handles = openMenu && {
      row: control('row-handle', 'Row options', DOTS.row, () =>
        choose('row', handles!.row),
      ),
      column: control('column-handle', 'Column options', DOTS.column, () =>
        choose('column', handles!.column),
      ),
    }
    const adders = {
      row: control('add-row', 'Add row', PLUS, addRow),
      column: control('add-column', 'Add column', PLUS, addColumn),
    }
    view.scrollDOM.append(layer)

    function target(): Shown | null {
      const { state } = view
      if (state.readOnly) return null
      if (hovered) return hovered
      const active = view.hasFocus ? activeCell(state) : null
      return active && shownAt(active)
    }

    function read() {
      const shown = target()
      const table =
        shown &&
        view.state.facet(gridTables).find(({ from }) => from === shown.from)
      const row = table?.rows[shown!.row]
      if (!shown || !row) return null
      const line = closestAt(view, row.from, ROW_CLASS)
      const cell = line?.querySelectorAll(`.${CELL_CLASS}`)[shown.column]
      const grid = line?.closest(`.${TABLE_CLASS}`)
      const clip = grid?.closest(`.${SCROLL_CLASS}`)
      if (!line || !cell || !grid || !clip) return null
      const origin = layer.getBoundingClientRect()
      const box = (el: Element): Box => {
        const { left, top, width, height } = el.getBoundingClientRect()
        return {
          left: left - origin.left,
          top: top - origin.top,
          width,
          height,
        }
      }
      return {
        shown,
        edge: clipLeft(view.scrollDOM) - origin.left,
        width: view.scrollDOM.clientWidth,
        cell: box(cell),
        line: box(line),
        grid: box(grid),
        clip: box(clip),
      }
    }

    function put(button: HTMLElement, at: Partial<Box> | null) {
      button.style.display = at ? '' : 'none'
      for (const side of ['left', 'top', 'width', 'height'] as const)
        button.style[side] = at?.[side] === undefined ? '' : `${at[side]}px`
    }

    function write(found: ReturnType<typeof read>) {
      placed = found?.shown ?? null
      layer.style.visibility = found ? '' : 'hidden'
      if (!found) return
      const { cell, line, grid, clip, width, edge } = found
      const left = Math.max(grid.left, clip.left)
      const right = Math.min(grid.left + grid.width, clip.left + clip.width)
      const middle = cell.left + cell.width / 2
      if (handles) {
        const tight = left - edge < ROW_HANDLE + HANDLE_GAP
        handles.row.classList.toggle('cm-live-table-row-handle-tight', tight)
        put(handles.row, {
          left: tight ? Math.max(left, edge + TIGHT_HANDLE) : left,
          top: line.top + line.height / 2,
        })
        put(
          handles.column,
          middle > left && middle < right
            ? { left: middle, top: grid.top }
            : null,
        )
      }
      put(adders.row, {
        left,
        top: grid.top + grid.height,
        width: right - left,
      })
      put(adders.column, {
        left: Math.min(right + ADD_GAP, width - ADD_WIDTH),
        top: grid.top,
        height: grid.height,
      })
    }

    const place = { key: 'cm-live-table-controls', read, write }
    const measure = () => view.requestMeasure(place)

    function hover(next: Shown | null) {
      if (
        next?.from === hovered?.from &&
        next?.row === hovered?.row &&
        next?.column === hovered?.column
      )
        return
      hovered = next
      measure()
    }

    function nearTable({ clientX, clientY }: PointerEvent) {
      if (!hovered) return false
      const box = closestAt(
        view,
        hovered.from,
        TABLE_CLASS,
      )?.getBoundingClientRect()
      return (
        box !== undefined &&
        clientX > box.left - REACH &&
        clientX < box.right + REACH &&
        clientY > box.top - REACH &&
        clientY < box.bottom + REACH
      )
    }

    const controller = new AbortController()
    const { signal } = controller
    view.dom.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch' || event.buttons) return
        if (event.target instanceof Node && layer.contains(event.target)) return
        const found = placeOf(view, event.target)
        if (found) hover(shownAt(found))
        else if (!nearTable(event)) hover(null)
      },
      { signal },
    )
    view.dom.addEventListener('pointerleave', () => hover(null), { signal })
    view.contentDOM.addEventListener('scroll', measure, {
      capture: true,
      passive: true,
      signal,
    })
    measure()

    return {
      update(update: ViewUpdate) {
        if (update.docChanged) hovered = null
        if (
          update.docChanged ||
          update.selectionSet ||
          update.focusChanged ||
          update.geometryChanged ||
          update.viewportChanged ||
          update.startState.readOnly !== update.state.readOnly
        )
          measure()
      },
      destroy() {
        controller.abort()
        layer.remove()
      },
    }
  })
}
