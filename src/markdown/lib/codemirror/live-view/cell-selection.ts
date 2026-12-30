import type { EditorState, SelectionRange } from '@codemirror/state'
import { EditorView, layer, RectangleMarker } from '@codemirror/view'
import { SCROLL_CLASS } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import {
  cellBlock,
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

function* textRects(view: EditorView, { from, to }: SelectionRange) {
  const start = view.domAtPos(from, 1)
  const end = view.domAtPos(to, -1)
  const selected = document.createRange()
  selected.setStart(start.node, start.offset)
  selected.setEnd(end.node, end.offset)
  const { commonAncestorContainer: root } = selected
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const text = document.createRange()
  for (
    let node: Node | null =
      root.nodeType === Node.TEXT_NODE ? root : texts.nextNode();
    node;
    node = texts.nextNode()
  ) {
    if (!selected.intersectsNode(node)) continue
    text.selectNodeContents(node)
    if (node === start.node) text.setStart(node, start.offset)
    if (node === end.node) text.setEnd(node, end.offset)
    const clip = node.parentElement
      ?.closest(`.${SCROLL_CLASS}`)
      ?.getBoundingClientRect()
    for (const { left, right, top, bottom } of text.getClientRects()) {
      const visibleLeft = clip ? Math.max(left, clip.left) : left
      const visibleRight = clip ? Math.min(right, clip.right) : right
      if (visibleLeft < visibleRight)
        yield { left: visibleLeft, right: visibleRight, top, bottom }
    }
  }
}

function markers(view: EditorView) {
  if (!selectsInCells(view.state)) return []
  const { scrollDOM } = view
  const origin = scrollDOM.getBoundingClientRect()
  const left = origin.left - scrollDOM.scrollLeft
  const top = origin.top - scrollDOM.scrollTop
  return view.state.selection.ranges
    .filter((range) => !range.empty)
    .flatMap((range) =>
      [...textRects(view, range)].map(
        (rect) =>
          new RectangleMarker(
            'cm-selectionBackground',
            rect.left - left,
            rect.top - top,
            rect.right - rect.left,
            rect.bottom - rect.top,
          ),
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
