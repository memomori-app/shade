import type { EditorState } from '@codemirror/state'
import { EditorView, layer, RectangleMarker } from '@codemirror/view'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import {
  CELL_CLASS,
  closestAt,
  SCROLL_CLASS,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import {
  cellBlock,
  cellSpans,
  gridTables,
  inOneTable,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

const SELECTS_ATTRS = { class: 'cm-live-selects-in-cells' }
const NO_ATTRS = {}

const selectsInCells = (state: EditorState) =>
  !state.selection.main.empty &&
  !cellBlock(state) &&
  state.selection.ranges.every((range) => inOneTable(state, range))

type Rect = { left: number; right: number; top: number; bottom: number }

function clip(rect: Rect, box: Rect): Rect | null {
  const left = Math.max(rect.left, box.left)
  const right = Math.min(rect.right, box.right)
  return left < right && rect.top < rect.bottom
    ? { ...rect, left, right }
    : null
}

const lineBetween = (start: Rect, end: Rect): Rect => ({
  left: Math.min(start.left, end.left),
  right: Math.max(start.left, end.left),
  top: start.top,
  bottom: start.bottom,
})

function wrappedLines(cell: Element, start: Rect, end: Rect): Rect[] {
  const box = cell.getBoundingClientRect()
  const { paddingLeft, paddingRight } = getComputedStyle(cell)
  const left = box.left + parseFloat(paddingLeft)
  const right = box.right - parseFloat(paddingRight)
  const adjacent = end.top - start.bottom < (start.bottom - start.top) / 2
  const seam = (start.bottom + end.top) / 2
  const [upper, lower] = adjacent ? [seam, seam] : [start.bottom, end.top]
  return [
    { left: start.left, right, top: start.top, bottom: upper },
    { left, right, top: upper, bottom: lower },
    { left, right: end.left, top: lower, bottom: end.bottom },
  ]
}

function highlightIn(view: EditorView, { from, to }: Span): Rect[] {
  const start = view.coordsAtPos(from, 1)
  const end = view.coordsAtPos(to, -1)
  if (!start || !end) return []
  const cell = closestAt(view, from, CELL_CLASS)
  const scroller = cell?.closest(`.${SCROLL_CLASS}`)
  if (!cell || !scroller) return []
  const oneLine = end.top < (start.top + start.bottom) / 2
  const lines = oneLine
    ? [lineBetween(start, end)]
    : wrappedLines(cell, start, end)
  const box = scroller.getBoundingClientRect()
  return lines.flatMap((line) => clip(line, box) ?? [])
}

function markers(view: EditorView) {
  const { state, scrollDOM } = view
  if (!selectsInCells(state)) return []
  const origin = scrollDOM.getBoundingClientRect()
  const x = origin.left - scrollDOM.scrollLeft * view.scaleX
  const y = origin.top - scrollDOM.scrollTop * view.scaleY
  return state.selection.ranges
    .flatMap((range) => cellSpans(state, range) ?? [])
    .flatMap((span) => highlightIn(view, span))
    .map(
      ({ left, right, top, bottom }) =>
        new RectangleMarker(
          'cm-selectionBackground',
          left - x,
          top - y,
          right - left,
          bottom - top,
        ),
    )
}

export const cellSelection = [
  EditorView.editorAttributes.compute([gridTables, 'selection'], (state) =>
    selectsInCells(state) ? SELECTS_ATTRS : NO_ATTRS,
  ),
  layer({
    above: false,
    class: 'cm-live-cell-selection',
    mount: (dom) => dom.classList.add('cm-selectionLayer'),
    markers,
    update: ({ selectionSet, viewportChanged }) =>
      selectionSet || viewportChanged,
  }),
]
