import {
  EditorSelection,
  EditorState,
  Transaction,
  type SelectionRange,
  type TransactionSpec,
} from '@codemirror/state'
import {
  layoutEdit,
  liveLayouts,
  pieceAt,
  type Layout,
  type LayoutPiece,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { tableEdit } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'

type Edit = Span & { insert: string }
type Fitted = { edit: Edit | null; caret?: number }

const textStart = (state: EditorState, { from, to }: LayoutPiece) =>
  from + Math.max(0, state.sliceDoc(from, to).search(/\S/))

const textEnd = (state: EditorState, { from, to }: LayoutPiece) =>
  from + state.sliceDoc(from, to).trimEnd().length

function drawnLayouts(state: EditorState): readonly Layout[] {
  const { layouts, raw } = state.facet(liveLayouts)
  return raw === null ? layouts : layouts.filter(({ id }) => id !== raw)
}

const holding = (layouts: readonly Layout[], pos: number) =>
  layouts.find(({ from, to }) => from <= pos && pos <= to)

export function nearestCaret(
  state: EditorState,
  layout: Layout,
  pos: number,
  forward: boolean,
): number {
  const pieces = layout.pieces.filter(({ missing, gap }) => !missing && !gap)
  const next = pieces.find(({ from }) => from > pos)
  const previous = pieces.findLast(({ to }) => to < pos)
  if (forward && next) return textStart(state, next)
  if (!forward && previous) return textEnd(state, previous)
  if (forward && layout.to < state.doc.length) return layout.to + 1
  if (!forward && layout.from > 0) return layout.from - 1
  if (previous) return textEnd(state, previous)
  return next ? textStart(state, next) : pos
}

function settle(
  state: EditorState,
  layouts: readonly Layout[],
  range: SelectionRange,
  before: SelectionRange,
): SelectionRange {
  const { anchor, head, empty, goalColumn } = range
  const atHead = holding(layouts, head)
  if (empty) {
    if (!atHead || pieceAt(atHead, head)) return range
    const pos = nearestCaret(state, atHead, head, head >= before.head)
    return EditorSelection.cursor(pos, undefined, undefined, goalColumn)
  }
  const atAnchor = holding(layouts, anchor)
  if (!atHead && !atAnchor) return range
  if (atHead && atHead === atAnchor) {
    const piece = pieceAt(atAnchor, anchor)
    if (piece && pieceAt(atAnchor, head) === piece) return range
    if (piece) {
      const edge = head > anchor ? piece.to : piece.from
      if (before.anchor !== anchor || before.head !== edge)
        return EditorSelection.range(anchor, edge, goalColumn)
    }
  }
  const forward = head > anchor
  const first = forward ? atAnchor : atHead
  const last = forward ? atHead : atAnchor
  const from = first ? first.from : range.from
  const to = last ? last.to : range.to
  if (from === range.from && to === range.to) return range
  return forward
    ? EditorSelection.range(from, to, goalColumn)
    : EditorSelection.range(to, from, goalColumn)
}

function regionOf({ pieces }: Layout, piece: LayoutPiece): Span {
  let first = pieces.indexOf(piece)
  let last = first
  const joins = (a?: LayoutPiece, b?: LayoutPiece) =>
    a && b && a.parent === b.parent && a.to + 1 === b.from
  while (joins(pieces[first - 1], pieces[first])) first--
  while (joins(pieces[last], pieces[last + 1])) last++
  return { from: pieces[first]!.from, to: pieces[last]!.to }
}

function fit(
  state: EditorState,
  layouts: readonly Layout[],
  edit: Edit,
): Fitted {
  const { from, to, insert } = edit
  const layout = layouts.find(
    (at) => from <= at.to && to >= at.from && !(from <= at.from && to >= at.to),
  )
  if (!layout) return { edit }
  const { doc } = state
  if (from === to) {
    if (pieceAt(layout, from)) return { edit }
    if (from === layout.from)
      return {
        edit: insert.endsWith('\n') ? edit : { ...edit, insert: `${insert}\n` },
        caret: from + insert.length,
      }
    if (from === layout.to)
      return {
        edit: insert.startsWith('\n')
          ? edit
          : { ...edit, insert: `\n${insert}` },
      }
    const above = layout.pieces.find(
      ({ to: end, missing, gap }) => !missing && !gap && end + 1 === from,
    )
    if (above && insert.endsWith('\n'))
      return {
        edit: { from: above.to, to: above.to, insert: `\n${insert.trimEnd()}` },
      }
    const pos = nearestCaret(state, layout, from, true)
    return pieceAt(layout, pos)
      ? { edit: { from: pos, to: pos, insert } }
      : { edit: null }
  }
  if (!insert && to === from + 1) {
    if (to === layout.from)
      return doc.lineAt(from).text.trim()
        ? { edit: null, caret: nearestCaret(state, layout, to, true) }
        : { edit }
    if (from === layout.to)
      return {
        edit: doc.lineAt(to).text.trim() ? null : edit,
        caret: nearestCaret(state, layout, from, false),
      }
  }
  const piece = pieceAt(layout, from) ?? pieceAt(layout, to)
  if (piece) {
    const region = regionOf(layout, piece)
    if (from >= region.from && to <= region.to) return { edit }
    const clipped = {
      from: Math.max(from, region.from),
      to: Math.min(to, region.to),
      insert,
    }
    return clipped.from < clipped.to || insert
      ? { edit: clipped, caret: clipped.from + insert.length }
      : { edit: null }
  }
  if (from < layout.from) {
    const end = layout.from - 1
    return { edit: from < end ? { from, to: end, insert } : null }
  }
  if (to > layout.to) {
    const start = layout.to + 1
    return { edit: start < to ? { from: start, to, insert } : null }
  }
  return { edit: null }
}

function guardEdit(
  tr: Transaction,
  layouts: readonly Layout[],
): Transaction | TransactionSpec | readonly TransactionSpec[] {
  const { startState: state } = tr
  const edits: Edit[] = []
  let caret: number | undefined
  let altered = false
  tr.changes.iterChanges((from, to, _fromB, _toB, text) => {
    const edit = { from, to, insert: text.toString() }
    const fitted = fit(state, layouts, edit)
    if (fitted.edit !== edit) altered = true
    if (fitted.caret !== undefined) {
      caret = fitted.caret
      altered = true
    }
    if (fitted.edit) edits.push(fitted.edit)
  }, true)
  if (!altered) return tr
  if (tr.isUserEvent('move')) return []
  const changes = state.changes(edits)
  return {
    changes,
    selection: {
      anchor: Math.min(
        caret ?? changes.mapPos(state.selection.main.head, 1),
        changes.newLength,
      ),
    },
    effects: tr.effects,
    scrollIntoView: true,
    userEvent: tr.annotation(Transaction.userEvent),
  }
}

export const layoutGuard = EditorState.transactionFilter.of((tr) => {
  if (tr.annotation(layoutEdit) || tr.annotation(tableEdit)) return tr
  const { startState } = tr
  const layouts = drawnLayouts(startState)
  if (!layouts.length) return tr
  if (tr.docChanged)
    return ['input', 'delete', 'move'].some((event) => tr.isUserEvent(event))
      ? guardEdit(tr, layouts)
      : tr
  if (!tr.selection) return tr
  const { ranges, mainIndex } = tr.selection
  const before = startState.selection.main
  const settled = ranges.map((range) =>
    settle(startState, layouts, range, before),
  )
  if (settled.every((range, index) => range === ranges[index])) return tr
  return [tr, { selection: EditorSelection.create(settled, mainIndex) }]
})
