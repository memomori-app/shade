import {
  type ChangeSpec,
  type EditorState,
  type TransactionSpec,
} from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import {
  containerNamed,
  type Containers,
} from '@memomori-app/charon/containers'
import { parseBlocks } from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import {
  blockOf,
  layoutAt,
  layoutContainers,
  layoutEdit,
  liveLayouts,
  partsOf,
  showLayoutSource,
  type LayoutNode,
  type LayoutPiece,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'

const OPTION_RE =
  /([a-z][\w-]*)(?:=(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s"']+))?/gi
const TITLES: Readonly<Record<string, string | undefined>> = {
  steps: 'Step',
  accordion: 'Panel',
  tabs: 'Tab',
}
const NUMBERED: Readonly<Record<string, string | undefined>> = {
  grid: 'Column',
  stack: 'Item',
  slider: 'Slide',
}

const written = (name: string, value: string | true) =>
  value === true ? name : `${name}="${value.replace(/["\\]/g, '\\$&')}"`

const OPENING_RE = /^(\s*:{3,}[ \t]*[a-z][\w-]*)[ \t]*(?:\{(.*)\})?\s*$/i

export function withOption(
  line: string,
  name: string,
  value: string | true | null,
): string {
  const [, head, options = ''] = OPENING_RE.exec(line) ?? []
  if (head === undefined) return line
  let found = false
  const kept = [...options.matchAll(OPTION_RE)].flatMap(([text, key]) => {
    if (key!.toLowerCase() !== name) return [text]
    if (found || value === null) return []
    found = true
    return [written(name, value)]
  })
  if (!found && value !== null) kept.push(written(name, value))
  return kept.length ? `${head} {${kept.join(' ')}}` : head
}

export function editLayout(view: EditorView, spec: TransactionSpec) {
  view.dispatch({
    scrollIntoView: true,
    userEvent: 'input',
    ...spec,
    annotations: layoutEdit.of(true),
    effects: [
      parseBlocks.of(null),
      ...(spec.effects ? [spec.effects].flat() : []),
    ],
  })
}

export function setOption(
  view: EditorView,
  { from, openTo }: LayoutNode,
  name: string,
  value: string | true | null,
) {
  const line = view.state.sliceDoc(from, openTo)
  const insert = withOption(line, name, value)
  if (insert === line) return
  editLayout(view, {
    changes: { from, to: openTo, insert },
    scrollIntoView: false,
  })
}

function partText(block: string, part: string, number: number) {
  const title = TITLES[block]
  const options = title ? ` {title="${title} ${number}"}` : ''
  const named = NUMBERED[block]
  return `::: ${part}${options}\n${named ? `${named} ${number}` : 'Text'}`
}

export function layoutText(block: string, containers?: Containers) {
  const part = containerNamed(block, containers)?.part?.name
  if (part === undefined) {
    const title = block === 'spoiler' ? ' {title="Spoiler"}' : ''
    return `::: ${block}${title}\nText\n:::`
  }
  const options = block === 'stack' ? ' {direction="horizontal"}' : ''
  const parts = [1, 2, 3].map(
    (number) => `${partText(block, part, number)}\n:::`,
  )
  return `::: ${block}${options}\n${parts.join('\n')}\n:::`
}

export function firstLineIn(text: string, at: number) {
  const body = /\n(?!:::)(.*)/.exec(text)
  if (!body) return { anchor: at + text.length }
  const anchor = at + body.index + 1
  return { anchor, head: anchor + body[1]!.length }
}

export function insertLayout(view: EditorView, block: string, given?: string) {
  const { state } = view
  const { doc } = state
  const { head } = state.selection.main
  const outer = layoutAt(state.facet(liveLayouts), head)
  const hidden =
    outer && !outer.pieces.some(({ from, to }) => from <= head && head <= to)
  const line = doc.lineAt(hidden ? outer.to : head)
  const empty = !line.text.trim() && !hidden
  const text = given ?? layoutText(block, state.facet(layoutContainers))
  const before = empty
    ? line.number > 1 && doc.line(line.number - 1).text.trim()
      ? '\n'
      : ''
    : '\n\n'
  const next = line.number < doc.lines ? doc.line(line.number + 1).text : null
  const after = next?.trim() ? '\n' : ''
  const from = empty ? line.from : line.to
  editLayout(view, {
    changes: { from, to: line.to, insert: before + text + after },
    selection: firstLineIn(text, from + before.length),
  })
  view.focus()
}

export type LayoutPlace = {
  block: LayoutNode
  part: LayoutNode | null
  piece: LayoutPiece
}

export function layoutPlace(state: EditorState): LayoutPlace | null {
  const piece = state.facet(liveLayouts).active?.piece
  if (!piece) return null
  const { parent } = piece
  return {
    piece,
    block: blockOf(parent),
    part: parent.block === undefined ? null : parent,
  }
}

export function addPart(view: EditorView, after = true) {
  const place = layoutPlace(view.state)
  if (!place) return
  const { block, part, piece } = place
  if (block.part === undefined) return
  const text = partText(block.name, block.part, partsOf(block).length + 1)
  const at = part ?? { from: piece.from, to: piece.to }
  const from = after ? at.to : at.from
  const insert = after ? `\n${text}\n:::` : `${text}\n:::\n`
  editLayout(view, {
    changes: { from, insert },
    selection: firstLineIn(text, from + (after ? 1 : 0)),
  })
}

function siblings({ block, part }: LayoutPlace) {
  const parts = partsOf(block)
  const at = part ? parts.indexOf(part) : -1
  return { parts, at }
}

export function canMovePart(state: EditorState, by: 1 | -1): boolean {
  const place = layoutPlace(state)
  if (!place?.part) return false
  const { parts, at } = siblings(place)
  return parts[at + by] !== undefined
}

export function movePart(view: EditorView, by: 1 | -1) {
  const { state } = view
  const place = layoutPlace(state)
  if (!place?.part || !canMovePart(state, by)) return
  const { parts, at } = siblings(place)
  const [first, second] =
    by > 0 ? [parts[at]!, parts[at + 1]!] : [parts[at - 1]!, parts[at]!]
  const one = state.sliceDoc(first.from, first.to)
  const two = state.sliceDoc(second.from, second.to)
  const { anchor, head } = state.selection.main
  const shift = by > 0 ? second.to - first.to : first.from - second.from
  editLayout(view, {
    changes: [
      { from: first.from, to: first.to, insert: two },
      { from: second.from, to: second.to, insert: one },
    ],
    selection: { anchor: anchor + shift, head: head + shift },
  })
}

function removal(state: EditorState, from: number, to: number): ChangeSpec {
  if (to < state.doc.length) return { from, to: to + 1 }
  return { from: Math.max(0, from - 1), to }
}

export function deleteBlock(view: EditorView, given?: LayoutNode) {
  const { state } = view
  const block = given ?? layoutPlace(state)?.block
  if (!block) return
  editLayout(view, {
    changes: { from: block.from, to: block.to },
    selection: { anchor: block.from },
    userEvent: 'delete',
  })
}

export function deletePart(view: EditorView) {
  const { state } = view
  const place = layoutPlace(state)
  if (!place) return
  const { block, part, piece } = place
  const { parts, at } = siblings(place)
  const removed = part ?? piece
  if (block.children.length === 1) return deleteBlock(view, block)
  const change = state.changes(removal(state, removed.from, removed.to))
  const beside = parts[at + 1] ?? parts[at - 1] ?? block.children[0]!
  const inside = firstPiece(beside)
  editLayout(view, {
    changes: change,
    selection: {
      anchor: inside
        ? change.mapPos(parts[at + 1] ? inside.from : inside.to)
        : change.mapPos(block.from),
    },
    userEvent: 'delete',
  })
}

export function firstPiece(
  node: LayoutNode | LayoutPiece | undefined,
): LayoutPiece | undefined {
  if (!node || node.kind === 'piece') return node
  for (const child of node.children) {
    const piece = firstPiece(child)
    if (piece) return piece
  }
  return undefined
}

export function editAsText(view: EditorView) {
  const active = view.state.facet(liveLayouts).active
  if (!active) return
  view.dispatch({ effects: showLayoutSource.of(active.layout.id) })
  view.focus()
}
