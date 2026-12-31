import type { SelectionRange } from '@codemirror/state'
import { EditorView, keymap, type Command } from '@codemirror/view'
import { containerLine, containerNamed } from '@memomori-app/charon/containers'
import {
  addPart,
  caretIn,
  deletePart,
  editLayout,
  layoutText,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-edits'
import {
  blockOf,
  layoutAt,
  layoutContainers,
  liveLayouts,
  type ActiveLayout,
  type Layout,
  type LayoutPiece,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import {
  enterPiece,
  layoutHost,
  leaveLayout,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-view'

type Seen = { piece: LayoutPiece; box: DOMRect }

function seenPieces(view: EditorView, layout: Layout): Seen[] {
  const host = layoutHost(view, layout)
  if (!host) return []
  return layout.pieces.flatMap((piece) =>
    host.isPieceShown(piece)
      ? [{ piece, box: host.slotAt(piece)!.el.getBoundingClientRect() }]
      : [],
  )
}

function nearest(seen: readonly Seen[], x: number, forward: boolean) {
  const edge = ({ box }: Seen) => (forward ? box.top : -box.bottom)
  const first = Math.min(...seen.map(edge))
  const aside = ({ box }: Seen) => Math.max(box.left - x, 0, x - box.right)
  return seen
    .filter((at) => edge(at) < first + 24)
    .toSorted((a, b) => aside(a) - aside(b))[0]?.piece
}

function goalOf(view: EditorView, main: SelectionRange) {
  const { left } = view.contentDOM.getBoundingClientRect()
  const caret = view.coordsAtPos(main.head)
  return main.goalColumn === undefined
    ? (caret?.left ?? left)
    : left + main.goalColumn
}

function enterFrom(
  view: EditorView,
  seen: readonly Seen[],
  x: number,
  forward: boolean,
) {
  const piece = nearest(seen, x, forward)
  if (!piece) return false
  enterPiece(view, piece, { x, edge: forward ? 'start' : 'end' })
  return true
}

const moveLine =
  (forward: boolean): Command =>
  (view) => {
    const { state } = view
    const { main, ranges } = state.selection
    if (ranges.length > 1 || !main.empty) return false
    const { layouts, active, raw } = state.facet(liveLayouts)
    const x = goalOf(view, main)
    const moved = view.moveVertically(main, forward)
    if (active) {
      const { shown, layout, piece } = active
      const stays =
        moved.head !== main.head &&
        moved.head >= shown.from &&
        moved.head <= shown.to
      const line = state.doc.lineAt(main.head)
      const atEdge = forward ? line.to === shown.to : line.from === shown.from
      if (
        stays &&
        !(atEdge && moved.head === (forward ? shown.to : shown.from))
      )
        return false
      const seen = seenPieces(view, layout)
      const here = seen.find((at) => at.piece === piece)?.box
      const beyond = seen.filter(
        ({ piece: other, box }) =>
          other !== piece &&
          here &&
          (forward ? box.top >= here.bottom - 2 : box.bottom <= here.top + 2),
      )
      if (!enterFrom(view, beyond, x, forward))
        leaveLayout(view, layout, forward)
      return true
    }
    const [low, high] = forward
      ? [main.head, moved.head]
      : [moved.head, main.head]
    const crossed = layouts
      .filter(
        ({ id, from, to }) =>
          id !== raw &&
          (forward ? from > low && from <= high : to < high && to >= low),
      )
      .at(forward ? 0 : -1)
    return crossed
      ? enterFrom(view, seenPieces(view, crossed), x, forward)
      : false
  }

const moveSide =
  (forward: boolean): Command =>
  (view) => {
    const { state } = view
    const { main, ranges } = state.selection
    if (ranges.length > 1 || !main.empty) return false
    const { active, layouts, raw } = state.facet(liveLayouts)
    if (!active) {
      const beside = layouts.find(
        ({ id, from, to }) =>
          id !== raw && (forward ? from - 1 : to + 1) === main.head,
      )
      if (!beside) return false
      const piece = seenPieces(view, beside).at(forward ? 0 : -1)?.piece
      if (piece) enterPiece(view, piece, { edge: forward ? 'start' : 'end' })
      return piece !== undefined
    }
    const { layout, piece, shown } = active
    if (main.head !== (forward ? shown.to : shown.from)) return false
    const seen = seenPieces(view, layout)
      .map((at) => at.piece)
      .filter((at) => !at.gap || at === piece)
    const next = seen[seen.indexOf(piece) + (forward ? 1 : -1)]
    if (next) enterPiece(view, next, { edge: forward ? 'start' : 'end' })
    else leaveLayout(view, layout, forward)
    return true
  }

const inPiece =
  (run: (view: EditorView, active: ActiveLayout) => boolean): Command =>
  (view) => {
    const { state } = view
    const { active } = state.facet(liveLayouts)
    return active !== null && state.selection.ranges.length === 1
      ? run(view, active)
      : false
  }

const isBlank = (view: EditorView, { from, to }: LayoutPiece) =>
  !view.state.sliceDoc(from, to).trim()

const joinsBefore = ({ pieces }: Layout, piece: LayoutPiece) => {
  const before = pieces[pieces.indexOf(piece) - 1]
  return before?.parent === piece.parent && before.to + 1 === piece.from
}

const erase = inPiece((view, { layout, piece }) => {
  const { main } = view.state.selection
  if (!main.empty || main.head !== piece.from || joinsBefore(layout, piece))
    return false
  if (isBlank(view, piece)) {
    if (piece.from !== piece.to) return true
    deletePart(view)
    return true
  }
  const line = view.state.doc.lineAt(main.head)
  if (!line.text.trim() && line.to < piece.to)
    editLayout(view, {
      changes: { from: line.from, to: line.to + 1 },
      userEvent: 'delete',
    })
  return true
})

const eraseForward = inPiece((view, { layout, piece }) => {
  const { main } = view.state.selection
  if (!main.empty || main.head !== piece.to) return false
  const next = layout.pieces[layout.pieces.indexOf(piece) + 1]
  return !next || !joinsBefore(layout, next)
})

const selectPiece = inPiece((view, { piece }) => {
  const { from, to } = view.state.selection.main
  const text = view.state.sliceDoc(piece.from, piece.to)
  if (!text.trim() || (from === piece.from && to === piece.to)) return false
  view.dispatch({
    selection: { anchor: piece.from, head: piece.to },
    userEvent: 'select',
  })
  return true
})

const addAfter = inPiece((view, { piece }) => {
  if (view.state.readOnly || blockOf(piece.parent).part === undefined)
    return false
  addPart(view)
  return true
})

export const expandLayout: Command = (view) => {
  const { state } = view
  const { main, ranges } = state.selection
  if (state.readOnly || ranges.length > 1 || !main.empty) return false
  const line = state.doc.lineAt(main.head)
  if (main.head !== line.to) return false
  const containers = state.facet(layoutContainers)
  const written = containerLine(line.text.trim(), containers)
  if (written?.kind !== 'open' || !containerNamed(written.name, containers))
    return false
  const { layouts, raw } = state.facet(liveLayouts)
  const layout = layoutAt({ ...state.facet(liveLayouts), layouts }, main.head)
  if (layout && (layout.id === raw || !line.text.trim())) return false
  const whole = layoutText(written.name, containers)
  const text = whole.slice(whole.indexOf('\n'))
  editLayout(view, {
    changes: { from: line.to, insert: text },
    selection: { anchor: line.to + caretIn(text) },
  })
  return true
}

export const layoutKeys = [
  keymap.of([
    { key: 'ArrowDown', run: moveLine(true) },
    { key: 'ArrowUp', run: moveLine(false) },
    { key: 'ArrowRight', run: moveSide(true) },
    { key: 'ArrowLeft', run: moveSide(false) },
    { key: 'Backspace', run: erase },
    { key: 'Delete', run: eraseForward },
    { key: 'Mod-a', run: selectPiece },
    { key: 'Mod-Enter', run: addAfter },
    { key: 'Enter', run: expandLayout },
  ]),
]
