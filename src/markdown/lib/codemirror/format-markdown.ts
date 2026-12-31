import { ensureSyntaxTree, syntaxTree } from '@codemirror/language'
import { type ChangeSpec, type EditorState, type Line } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'

import { startBelowTable } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  cellBlock,
  cellSpans,
  touchesTable,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

type Span = { from: number; to: number }
type MarkPair = { open: Span; close: Span }

const PARSE_MS = 100

const INLINE_MARKS = {
  bold: { mark: '**', node: 'StrongEmphasis' },
  italic: { mark: '*', node: 'Emphasis' },
  strikethrough: { mark: '~~', node: 'Strikethrough' },
  highlight: { mark: '==', node: null },
  code: { mark: '`', node: 'InlineCode' },
} as const

export type InlineStyle = keyof typeof INLINE_MARKS

const BLOCK_RE =
  /^((?:\s*>)*\s*)(#{1,6}\s+|(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?)?/
const QUOTE_RE = /^\s*>\s?/
const HIGHLIGHT_RE = /==(?=\S)(.+?)(?<=\S)==/g

const BLOCK_STYLES = {
  heading1: { marker: () => '# ', matches: /^#\s/ },
  heading2: { marker: () => '## ', matches: /^##\s/ },
  heading3: { marker: () => '### ', matches: /^###\s/ },
  bulletList: { marker: () => '- ', matches: /^[-*+]\s+$/ },
  numberedList: {
    marker: (index: number) => `${index + 1}. `,
    matches: /^\d+[.)]\s+$/,
  },
  taskList: { marker: () => '- [ ] ', matches: /\[[ xX]\]\s+$/ },
}

export type BlockStyle = keyof typeof BLOCK_STYLES

function edit(
  view: EditorView,
  changes: ChangeSpec,
  selection?: { anchor: number; head?: number },
) {
  view.dispatch({
    changes,
    selection,
    scrollIntoView: true,
    userEvent: 'input',
  })
  view.focus()
}

function selectedLines(state: EditorState): Line[] {
  const { from, to } = state.selection.main
  const first = state.doc.lineAt(from).number
  const end = state.doc.lineAt(to)
  const last = to > from && to === end.from ? end.number - 1 : end.number
  return Array.from({ length: last - first + 1 }, (_, index) =>
    state.doc.line(first + index),
  )
}

function selectedText(state: EditorState): Span[] {
  const { from, to, empty } = state.selection.main
  if (empty) return [{ from, to }]
  const cells = cellSpans(state, { from, to })
  if (cells) return cells
  return selectedLines(state).flatMap((line) => {
    const start = Math.max(
      from,
      line.from + BLOCK_RE.exec(line.text)![0].length,
    )
    const text = state.sliceDoc(start, Math.min(to, line.to))
    const trimmed = text.trim()
    if (start >= to || !trimmed) return []
    const at = start + text.indexOf(trimmed)
    return [{ from: at, to: at + trimmed.length }]
  })
}

function highlightAround(state: EditorState, span: Span): MarkPair | null {
  const line = state.doc.lineAt(span.from)
  for (const match of line.text.matchAll(HIGHLIGHT_RE)) {
    const from = line.from + match.index
    const to = from + match[0].length
    if (from <= span.from && to >= span.to)
      return {
        open: { from, to: from + 2 },
        close: { from: to - 2, to },
      }
  }
  return null
}

function marksAround(
  state: EditorState,
  style: InlineStyle,
  span: Span,
): MarkPair | null {
  const { mark, node: name } = INLINE_MARKS[style]
  if (name === null) return highlightAround(state, span)
  const tree = ensureSyntaxTree(state, span.to, PARSE_MS) ?? syntaxTree(state)
  for (
    let node: ReturnType<typeof tree.resolveInner> | null = tree.resolveInner(
      span.from,
      1,
    );
    node;
    node = node.parent
  ) {
    if (node.name !== name || node.to < span.to) continue
    const { firstChild: open, lastChild: close } = node
    if (open && close && open.from !== close.from)
      return {
        open: { from: open.from, to: open.to },
        close: { from: close.from, to: close.to },
      }
  }
  const { from, to } = span
  const { length } = mark
  const emptyPair =
    from === to &&
    state.sliceDoc(from - length, from) === mark &&
    state.sliceDoc(to, to + length) === mark &&
    state.sliceDoc(from - length - 1, from - length) !== mark[0]
  return emptyPair
    ? {
        open: { from: from - length, to: from },
        close: { from: to, to: to + length },
      }
    : null
}

export function toggleInline(view: EditorView, style: InlineStyle) {
  const { state } = view
  const { main } = state.selection
  const { mark } = INLINE_MARKS[style]
  const spans = selectedText(state)
  const pairs = spans.map((span) => marksAround(state, style, span))

  if (main.empty && !pairs[0]) {
    edit(
      view,
      { from: main.from, insert: mark + mark },
      { anchor: main.from + mark.length },
    )
    return
  }

  const marked = pairs.filter((pair) => pair !== null)
  const removed = new Map(marked.map((pair) => [pair.open.from, pair]))
  const changes = state.changes(
    marked.length === spans.length
      ? [...removed.values()].flatMap(({ open, close }) => [open, close])
      : spans.flatMap((span, index) =>
          pairs[index]
            ? []
            : [
                { from: span.from, insert: mark },
                { from: span.to, insert: mark },
              ],
        ),
  )
  const side = cellBlock(state) ? -1 : 1
  const from = changes.mapPos(main.from, side)
  const to = Math.max(from, changes.mapPos(main.to, -side))
  edit(
    view,
    changes,
    main.anchor <= main.head
      ? { anchor: from, head: to }
      : { anchor: to, head: from },
  )
}

function editLines(view: EditorView, changes: ChangeSpec) {
  const set = view.state.changes(changes)
  const { anchor, head } = view.state.selection.main
  edit(view, set, { anchor: set.mapPos(anchor, 1), head: set.mapPos(head, 1) })
}

export function toggleBlock(view: EditorView, style: BlockStyle) {
  if (touchesTable(view.state, view.state.selection.main)) return view.focus()
  const { marker, matches } = BLOCK_STYLES[style]
  const selected = selectedLines(view.state)
  const lines = selected
    .filter((line) => selected.length === 1 || line.text.trim())
    .map((line) => {
      const [, indent, current = ''] = BLOCK_RE.exec(line.text)!
      const from = line.from + indent!.length
      return { from, to: from + current.length, current }
    })
  const remove = lines.every(({ current }) => matches.test(current))
  editLines(
    view,
    lines.map(({ from, to }, index) => ({
      from,
      to,
      insert: remove ? '' : marker(index),
    })),
  )
}

export function cycleHeading(view: EditorView) {
  const lines = selectedLines(view.state)
  const { text } = lines.find((line) => line.text.trim()) ?? lines[0]!
  const level = /^#+(?=\s)/.exec(BLOCK_RE.exec(text)?.[2] ?? '')?.[0].length
  toggleBlock(
    view,
    level === 1
      ? 'heading2'
      : level === 2 || level === 3
        ? 'heading3'
        : 'heading1',
  )
}

export function indentLines(view: EditorView) {
  if (touchesTable(view.state, view.state.selection.main)) return view.focus()
  editLines(
    view,
    selectedLines(view.state)
      .filter((line) => line.text.trim())
      .map(({ from, text }) => ({
        from,
        insert: /^\s*\d+[.)]\s/.test(text) ? '   ' : '  ',
      })),
  )
}

export function toggleQuote(view: EditorView) {
  if (touchesTable(view.state, view.state.selection.main)) return view.focus()
  const lines = selectedLines(view.state)
  const quotes = lines.map((line) => QUOTE_RE.exec(line.text)?.[0].length ?? 0)
  const remove = quotes.every((length) => length > 0)
  editLines(
    view,
    lines.map(({ from }, index) =>
      remove ? { from, to: from + quotes[index]! } : { from, insert: '> ' },
    ),
  )
}

export function insertCodeBlock(view: EditorView) {
  startBelowTable(view)
  const { state } = view
  const { main } = state.selection
  const lines = selectedLines(state)
  const first = lines[0]!
  const last = lines.at(-1)!

  if (main.empty) {
    const before = first.text.trim() ? '\n```\n' : '```\n'
    edit(
      view,
      { from: first.to, insert: `${before}\n\`\`\`` },
      { anchor: first.to + before.length },
    )
    return
  }

  const runs = state.sliceDoc(first.from, last.to).match(/`{3,}/g) ?? []
  const fence = '`'.repeat(Math.max(3, ...runs.map((run) => run.length + 1)))
  const start = first.from + fence.length + 1
  edit(
    view,
    [
      { from: first.from, insert: `${fence}\n` },
      { from: last.to, insert: `\n${fence}` },
    ],
    { anchor: start, head: start + last.to - first.from },
  )
}

export function insertDivider(view: EditorView) {
  startBelowTable(view)
  const { doc, selection } = view.state
  const line = doc.lineAt(selection.main.to)
  const follows =
    line.number > 1 && doc.line(line.number - 1).text.trim() !== ''
  const gap = line.text.trim() ? '\n\n' : follows ? '\n' : ''
  const insert = `${gap}---\n`
  edit(view, { from: line.to, insert }, { anchor: line.to + insert.length })
}
