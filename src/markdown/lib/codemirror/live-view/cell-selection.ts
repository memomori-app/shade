import type { EditorState, SelectionRange } from '@codemirror/state'
import { EditorView, layer, RectangleMarker } from '@codemirror/view'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import {
  CELL_CLASS,
  SCROLL_CLASS,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import {
  cellBlock,
  cellSpans,
  gridTables,
  tableAt,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

const SELECTS_ATTRS = { class: 'cm-live-selects-in-cells' }
const NO_ATTRS = {}

const inTable = (state: EditorState, { from, to }: SelectionRange) => {
  const table = tableAt(state, from)
  return table !== null && to <= table.to
}

const selectsInCells = (state: EditorState) =>
  !state.selection.main.empty &&
  !cellBlock(state) &&
  state.selection.ranges.every((range) => inTable(state, range))

type Rect = { left: number; right: number; top: number; bottom: number }

function clip(rect: Rect, box: Rect): Rect | null {
  const left = Math.max(rect.left, box.left)
  const right = Math.min(rect.right, box.right)
  return left < right && rect.top < rect.bottom
    ? { ...rect, left, right }
    : null
}

function highlightIn(view: EditorView, { from, to }: Span): Rect[] {
  const start = view.coordsAtPos(from, 1)
  const end = view.coordsAtPos(to, -1)
  const { node } = view.domAtPos(from, 1)
  const cell = (node instanceof Element ? node : node.parentElement)?.closest(
    `.${CELL_CLASS}`,
  )
  const scroller = cell?.closest(`.${SCROLL_CLASS}`)
  if (!start || !end || !cell || !scroller) return []
  const { left: cellLeft, right: cellRight } = cell.getBoundingClientRect()
  const { paddingLeft, paddingRight } = getComputedStyle(cell)
  const left = cellLeft + parseFloat(paddingLeft)
  const right = cellRight - parseFloat(paddingRight)
  const oneLine = end.top < (start.top + start.bottom) / 2
  const adjacent = end.top - start.bottom < (start.bottom - start.top) / 2
  const seam = adjacent ? (start.bottom + end.top) / 2 : null
  const upper = seam ?? start.bottom
  const lower = seam ?? end.top
  const lines = oneLine
    ? [
        {
          left: start.left,
          right: end.left,
          top: start.top,
          bottom: start.bottom,
        },
      ]
    : [
        { left: start.left, right, top: start.top, bottom: upper },
        { left, right, top: upper, bottom: lower },
        { left, right: end.left, top: lower, bottom: end.bottom },
      ]
  const box = scroller.getBoundingClientRect()
  return lines.flatMap((line) => clip(line, box) ?? [])
}

function markers(view: EditorView) {
  const { state, scrollDOM } = view
  if (!selectsInCells(state)) return []
  const origin = scrollDOM.getBoundingClientRect()
  const x = origin.left - scrollDOM.scrollLeft
  const y = origin.top - scrollDOM.scrollTop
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
  EditorView.editorAttributes.compute(
    [gridTables, 'selection', 'doc'],
    (state) => (selectsInCells(state) ? SELECTS_ATTRS : NO_ATTRS),
  ),
  layer({
    above: false,
    class: 'cm-live-cell-selection',
    mount: (dom) => dom.classList.add('cm-selectionLayer'),
    markers,
    update: ({ docChanged, selectionSet, geometryChanged, viewportChanged }) =>
      docChanged || selectionSet || geometryChanged || viewportChanged,
  }),
]
