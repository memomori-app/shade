import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'
import {
  deleteTable,
  tableCommands,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  closestAt,
  ROW_CLASS,
  SCROLL_CLASS,
  TABLE_CLASS,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import {
  activeCell,
  selectedBlock,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

const GAP = 4

const svg = (path: string) =>
  `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const MINUS = svg('<path d="M5 12h14"/>')
const PLUS = svg('<path d="M12 5v14M5 12h14"/>')
const TRASH = svg(
  '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
)

const counted = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? '' : 's'}`

type Span = { top: number; bottom: number }

function shownArea(view: EditorView): Span {
  const { dom, scrollDOM, contentDOM } = view
  const inner = nearestScroller(contentDOM)
  const scrollsItself = scrollDOM.scrollHeight > scrollDOM.clientHeight
  const end = scrollsItself ? inner : nearestScroller(dom)
  const margins = view.state
    .facet(EditorView.scrollMargins)
    .map((margin) => margin(view))
  const reserved = (side: 'top' | 'bottom') =>
    Math.max(0, ...margins.map((margin) => margin?.[side] ?? 0))
  return {
    top: Math.max(inner?.getBoundingClientRect().top ?? 0, 0) + reserved('top'),
    bottom:
      Math.min(
        end?.getBoundingClientRect().bottom ?? window.innerHeight,
        window.innerHeight,
      ) - reserved('bottom'),
  }
}

function barTop(table: Span, row: Span, area: Span, height: number) {
  const space = height + GAP
  if (table.top - space >= area.top) return table.top - space
  if (table.bottom + space <= area.bottom) return table.bottom + GAP
  if (row.top - space >= area.top + GAP) return area.top + GAP
  return area.bottom - space
}

export const tableControls = ViewPlugin.define((view) => {
  const bar = document.createElement('div')
  bar.className = 'cm-live-table-bar'
  bar.contentEditable = 'false'
  bar.setAttribute('role', 'toolbar')
  bar.setAttribute('aria-label', 'Table')
  bar.style.visibility = 'hidden'
  bar.addEventListener('mousedown', (event) => event.preventDefault())

  function group() {
    const el = document.createElement('div')
    el.className = 'cm-live-table-bar-group'
    bar.append(el)
    return el
  }

  function button(
    parent: HTMLElement,
    label: string,
    icon: string,
    run: (view: EditorView) => void,
  ) {
    const el = document.createElement('button')
    el.type = 'button'
    el.tabIndex = -1
    el.setAttribute('aria-label', label)
    el.title = label
    el.innerHTML = icon
    el.addEventListener('click', () => run(view))
    parent.append(el)
    return el
  }

  function stepper(
    noun: string,
    remove: (view: EditorView) => void,
    add: (view: EditorView) => void,
  ) {
    const el = group()
    const minus = button(el, `Delete ${noun}`, MINUS, remove)
    const count = document.createElement('span')
    el.append(count)
    button(el, `Add ${noun}`, PLUS, add)
    return (total: number, picked: number) => {
      count.textContent = counted(total, noun)
      minus.disabled = picked === total
    }
  }

  const showRows = stepper(
    'row',
    tableCommands.deleteRow,
    tableCommands.insertRowBelow,
  )
  const showColumns = stepper(
    'column',
    tableCommands.deleteColumn,
    tableCommands.insertColumnRight,
  )
  button(group(), 'Delete table', TRASH, deleteTable)
  view.dom.append(bar)

  function target() {
    const { state } = view
    if (state.readOnly || !view.hasFocus) return null
    const place = activeCell(state)
    const block = selectedBlock(state)
    return place && block && { ...place, ...block }
  }

  function showCounts() {
    const found = target()
    if (!found) return
    const { table, top, bottom, left, right } = found
    showRows(table.rows.length, bottom - top + 1)
    showColumns(table.columns, right - left + 1)
  }

  function read() {
    const found = target()
    const line =
      found && closestAt(view, found.table.rows[found.row]!.from, ROW_CLASS)
    const grid = line?.closest(`.${TABLE_CLASS}`)?.getBoundingClientRect()
    const clip = line?.closest(`.${SCROLL_CLASS}`)?.getBoundingClientRect()
    if (!line || !grid || !clip) return null
    const area = shownArea(view)
    if (grid.bottom <= area.top || grid.top >= area.bottom) return null
    const origin = view.dom.getBoundingClientRect()
    const { width, height } = bar.getBoundingClientRect()
    const start = Math.max(grid.left, clip.left)
    const middle = (start + Math.min(grid.right, clip.right)) / 2
    return {
      left: Math.max(start, middle - width / 2) - origin.left,
      top:
        barTop(grid, line.getBoundingClientRect(), area, height) - origin.top,
    }
  }

  function write(at: ReturnType<typeof read>) {
    bar.style.visibility = at ? '' : 'hidden'
    bar.style.left = `${at?.left ?? 0}px`
    bar.style.top = `${at?.top ?? 0}px`
  }

  const place = { key: 'cm-live-table-bar', read, write }
  const measure = () => view.requestMeasure(place)
  const follow = () => {
    if (target()) measure()
  }
  const controller = new AbortController()
  view.dom.ownerDocument.addEventListener('scroll', follow, {
    capture: true,
    passive: true,
    signal: controller.signal,
  })
  showCounts()
  measure()

  return {
    update(update: ViewUpdate) {
      if (
        update.docChanged ||
        update.selectionSet ||
        update.focusChanged ||
        update.geometryChanged ||
        update.viewportChanged ||
        update.startState.readOnly !== update.state.readOnly
      ) {
        showCounts()
        measure()
      }
    },
    destroy() {
      controller.abort()
      bar.remove()
    },
  }
})
