import { completionStatus } from '@codemirror/autocomplete'
import {
  EditorSelection,
  type ChangeSpec,
  type EditorState,
  type Line,
} from '@codemirror/state'
import { EditorView, keymap, type Command } from '@codemirror/view'
import { moveLineDown, moveLineUp } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { leadingSpace } from '@memomori-app/shade/markdown/lib/codemirror/leading-space'
import type {
  Block,
  BlockField,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import {
  layoutAt,
  liveLayouts,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { tableAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  calloutTitle,
  textStart,
  writtenBlocks,
  type WrittenBlock,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'
import {
  BLOCK_RE,
  selectedLines,
  shiftLines,
} from '@memomori-app/shade/markdown/lib/codemirror/shift-lines'

const covers = (outer: Span, inner: Span) =>
  outer.from <= inner.from && inner.to <= outer.to

const edit = (
  view: EditorView,
  userEvent: string,
  changes: ChangeSpec,
  caret?: number,
) => {
  view.dispatch({
    changes,
    selection: caret === undefined ? undefined : { anchor: caret },
    scrollIntoView: true,
    userEvent,
  })
  return true
}

const eraseSpan = (view: EditorView, from: number, to: number) =>
  edit(view, 'delete.backward', { from, to }, from)

const place = (view: EditorView, anchor: number) => {
  view.dispatch({
    selection: { anchor },
    scrollIntoView: true,
    userEvent: 'select',
  })
  return true
}

const selectWritten: Command = (view) => {
  const { state } = view
  const { main, ranges } = state.selection
  if (ranges.length > 1 || tableAt(state, main.head)) return false
  const next = writtenBlocks(state, main.head).find(
    (block) =>
      covers(block, main) &&
      block.content &&
      !covers(main, block.content) &&
      state.sliceDoc(block.content.from, block.content.to).trim(),
  )?.content
  if (!next) return false
  view.dispatch({
    selection: { anchor: next.from, head: next.to },
    userEvent: 'select',
  })
  return true
}

const fencedAt = (state: EditorState, pos: number) =>
  writtenBlocks(state, pos).find(({ kind }) =>
    ['code', 'math', 'frontmatter'].includes(kind),
  )

function caretInBlock({ state }: EditorView) {
  const { main, ranges } = state.selection
  if (state.readOnly || ranges.length > 1 || !main.empty) return null
  const line = state.doc.lineAt(main.head)
  return { state, head: main.head, line, block: fencedAt(state, main.head) }
}

const closingLine = ({ doc }: EditorState, block: WrittenBlock) =>
  block.isFenced ? doc.lineAt(block.to).number : Infinity

const breakLine: Command = (view) => {
  const { state } = view
  const { main, ranges } = state.selection
  const block = ranges.length === 1 && fencedAt(state, main.from)
  if (state.readOnly || !block || !covers(block, main)) return false
  if (!block.prefix && block.kind !== 'math') return false
  const line = state.doc.lineAt(main.from)
  const last = state.doc.lineAt(main.to).number
  if (last >= closingLine(state, block)) return false
  const isOpening = line.from <= block.from
  const start = textStart(line, block)
  const indent = isOpening
    ? ''
    : leadingSpace(state.sliceDoc(start, Math.max(start, main.from)))
  const insert = `\n${block.prefix}${indent}`
  return edit(
    view,
    'input',
    { from: main.from, to: main.to, insert },
    main.from + insert.length,
  )
}

function closedBefore(state: EditorState, pos: number) {
  if (pos === 0) return undefined
  const block = fencedAt(state, pos - 1)
  return block?.isFenced && block.to === pos - 1 && block.kind !== 'frontmatter'
    ? block
    : undefined
}

function quoteJoinedAt(state: EditorState, pos: number, line: Line) {
  if (pos === line.from) return undefined
  const [block] = writtenBlocks(state, pos)
  return block?.kind === 'quote' &&
    block.from < line.from &&
    pos === textStart(line, block) &&
    !tableAt(state, pos)
    ? block
    : undefined
}

const eraseBefore: Command = (view) => {
  const at = caretInBlock(view)
  if (!at) return false
  const { state, head, line, block } = at
  const quote = quoteJoinedAt(state, head, line)
  if (quote) {
    const before = state.doc.line(line.number - 1)
    const isTitle = calloutTitle(before, quote) !== undefined
    if (isTitle && head < line.to) return true
    return eraseSpan(view, before.to, head)
  }
  if (!block) {
    const before = head === line.from && closedBefore(state, head)
    if (!before || tableAt(state, head)) return false
    if (line.text.trim()) return place(view, (before.content ?? before).to)
    return eraseSpan(view, before.to, line.to)
  }
  const start = textStart(line, block)
  if (!block.isFenced || !block.content || line.from <= block.from) return false
  if (head !== start && head !== line.from) return false
  const { content } = block
  const isClosing = line.number === closingLine(state, block)
  if (head === line.from && isClosing && start !== head) return true
  const before = state.doc.line(line.number - 1)
  const isFirst = before.from <= block.from
  if (isFirst && !isClosing) {
    if (state.sliceDoc(content.from, content.to).trim()) return true
    if (block.kind === 'frontmatter') return true
    return eraseSpan(view, block.from, block.to)
  }
  if (isClosing) {
    const isBlank = !state.sliceDoc(textStart(before, block), before.to).trim()
    if (!isBlank || isFirst) return true
    return edit(
      view,
      'delete.backward',
      { from: before.from, to: line.from },
      state.doc.lineAt(before.from - 1).to,
    )
  }
  if (!block.prefix) return false
  return eraseSpan(view, before.to, start)
}

const eraseAfter: Command = (view) => {
  const at = caretInBlock(view)
  if (!at) return false
  const { state, head, line, block } = at
  if (head !== line.to || line.number === state.doc.lines) return false
  if (tableAt(state, head)) return false
  const next = state.doc.line(line.number + 1)
  const inside = block && head < block.to
  if (inside) {
    if (!block.isFenced) return false
    const isLast = next.number === closingLine(state, block)
    if (isLast || line.from <= block.from) return true
    if (!block.prefix) return false
    return edit(view, 'delete.forward', {
      from: head,
      to: textStart(next, block),
    })
  }
  if (!line.text.trim() || !next.text.trim()) return false
  if (tableAt(state, next.from)) return false
  const { layouts } = state.facet(liveLayouts)
  if (layouts.some(({ from }) => from === next.from)) return false
  const markup = BLOCK_RE.exec(next.text)![0].length
  const opened = fencedAt(state, next.to)
  if (opened && state.doc.lineAt(opened.from).number === next.number)
    return true
  if (block?.isFenced) return true
  return markup
    ? edit(view, 'delete.forward', { from: head, to: next.from + markup })
    : false
}

const toLineStart =
  (selects: boolean): Command =>
  (view) => {
    const { state } = view
    if (state.selection.ranges.some(({ head }) => tableAt(state, head)))
      return false
    const ranges = state.selection.ranges.map((range) => {
      const moved = view.moveToLineBoundary(range, false)
      const line = state.doc.lineAt(range.head)
      const block = writtenBlocks(state, range.head)[0]
      const isText = !block || block.kind === 'quote'
      const inner = isText ? line.from : textStart(line, block)
      const start = isText
        ? line.from + BLOCK_RE.exec(line.text)![0].length
        : inner + leadingSpace(state.sliceDoc(inner, line.to)).length
      const head =
        moved.head < start && range.head > start
          ? start
          : range.head === start
            ? line.from
            : moved.head
      return selects
        ? EditorSelection.range(range.anchor, head)
        : EditorSelection.cursor(head, 1)
    })
    view.dispatch({
      selection: EditorSelection.create(ranges, state.selection.mainIndex),
      scrollIntoView: true,
      userEvent: 'select',
    })
    return true
  }

const shiftText =
  (deeper: boolean): Command =>
  (view) => {
    const { state } = view
    const { main, ranges } = state.selection
    if (state.readOnly || ranges.length > 1) return false
    if (tableAt(state, main.head)) return false
    const block = writtenBlocks(state, main.head).find(
      ({ kind }) => kind !== 'quote',
    )
    if (!block) return shiftLines(view, deeper)
    if (!covers(block, main)) return false
    const unit = state.facet(indentUnit)
    const isFence = (line: Line) =>
      block.isFenced &&
      (line.from <= block.from || line.number === closingLine(state, block))
    if (deeper && main.empty) {
      const line = state.doc.lineAt(main.head)
      if (isFence(line)) return true
      const start = textStart(line, block)
      if (main.head < start) return place(view, start)
      const insert = unit.slice((main.head - start) % unit.length)
      return edit(
        view,
        'input.indent',
        { from: main.head, insert },
        main.head + insert.length,
      )
    }
    const changes: ChangeSpec[] = []
    for (const line of selectedLines(state)) {
      const from = textStart(line, block)
      if (isFence(line) || !state.sliceDoc(from, line.to).trim()) continue
      if (deeper) changes.push({ from, insert: unit })
      else {
        const spaces = /^(?:\t| *)/.exec(state.sliceDoc(from, line.to))![0]
        const length = Math.min(spaces.length, unit.length)
        if (length) changes.push({ from, to: from + length })
      }
    }
    return changes.length
      ? edit(view, deeper ? 'input.indent' : 'delete.dedent', changes)
      : true
  }

const KEPT_KINDS: ReadonlySet<Block['kind']> = new Set([
  'math',
  'html',
  'layout',
  'image',
  'table',
] as const)

function edgeOfNote(
  state: EditorState,
  field: BlockField,
  forward: boolean,
): string | null {
  const edge = forward ? state.doc.length : 0
  const written = writtenBlocks(state, edge).at(-1)
  if (written?.kind === 'quote') return '\n\n'
  if (written?.kind === 'code' && (written.isFenced || !forward)) return '\n'
  const drawn = state
    .field(field)
    .blocks.find(({ from, to }) => (forward ? to : from) === edge)
  return drawn && KEPT_KINDS.has(drawn.kind) ? '\n' : null
}

function leaveNote(view: EditorView, field: BlockField, forward: boolean) {
  const { state } = view
  const insert = state.readOnly ? null : edgeOfNote(state, field, forward)
  if (insert === null) return false
  const at = forward ? state.doc.length : 0
  return edit(
    view,
    'input',
    { from: at, insert },
    forward ? at + insert.length : 0,
  )
}

const leaveAtEdge =
  (field: BlockField, forward: boolean): Command =>
  (view) => {
    const { state } = view
    const { main, ranges } = state.selection
    const edge = forward ? state.doc.length : 0
    const line = state.doc.lineAt(main.head)
    if (ranges.length > 1 || !main.empty) return false
    if (edge < line.from || edge > line.to) return false
    if (tableAt(state, main.head)) return false
    if (layoutAt(state.facet(liveLayouts), main.head)) return false
    const isAtFence = fencedAt(state, main.head) !== undefined
    return main.head === edge || isAtFence
      ? leaveNote(view, field, forward)
      : false
  }

const keepInBlock =
  (move: Command, forward: boolean): Command =>
  (view) => {
    const { state } = view
    const { main, ranges } = state.selection
    const block = ranges.length === 1 && fencedAt(state, main.head)
    if (!block || !block.isFenced || !block.content) return false
    if (!covers(block.content, main)) return false
    const { doc } = state
    const isAtEdge = forward
      ? doc.lineAt(main.to).to === block.content.to
      : doc.lineAt(main.from).number === doc.lineAt(block.content.from).number
    return isAtEdge || move(view)
  }

const below = (field: BlockField) =>
  EditorView.domEventHandlers({
    mousedown(event, view) {
      if (event.button !== 0 || event.target !== view.contentDOM) return false
      const last = view.contentDOM.lastElementChild?.getBoundingClientRect()
      if (!last || event.clientY <= last.bottom) return false
      if (!leaveNote(view, field, true)) return false
      event.preventDefault()
      view.focus()
      return true
    },
  })

const unlessCompleting =
  (run: Command): Command =>
  (view) =>
    completionStatus(view.state) === 'active' ? false : run(view)

export function writtenKeys(field: BlockField) {
  const home = { run: toLineStart(false), shift: toLineStart(true) }
  return [
    below(field),
    keymap.of([
      { key: 'Mod-a', run: selectWritten },
      { key: 'Enter', run: unlessCompleting(breakLine) },
      { key: 'Backspace', run: eraseBefore },
      { key: 'Delete', run: eraseAfter },
      { key: 'Home', ...home },
      { mac: 'Cmd-ArrowLeft', ...home },
      {
        key: 'Tab',
        run: unlessCompleting(shiftText(true)),
        shift: shiftText(false),
      },
      { key: 'ArrowDown', run: unlessCompleting(leaveAtEdge(field, true)) },
      { key: 'ArrowUp', run: unlessCompleting(leaveAtEdge(field, false)) },
      { key: 'Alt-ArrowDown', run: keepInBlock(moveLineDown, true) },
      { key: 'Alt-ArrowUp', run: keepInBlock(moveLineUp, false) },
    ]),
  ]
}
