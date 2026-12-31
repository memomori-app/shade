import {
  Annotation,
  Facet,
  StateEffect,
  type ChangeDesc,
  type EditorState,
  type Text,
  type Transaction,
} from '@codemirror/state'
import {
  containerNamed,
  unknownOptions,
  type ContainerNode,
  type ContainerOptions,
  type Containers,
  type UnknownOption,
} from '@memomori-app/charon/containers'
import type { sharedSyntax } from '@memomori-app/shade/markdown/lib/codemirror/live-view/syntax'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

type Token = ReturnType<ReturnType<typeof sharedSyntax>['parse']>[number]
type Attributes = readonly (readonly [string, string])[]

export type LayoutPiece = Span & {
  kind: 'piece'
  parent: LayoutNode
  source: string
  gap: boolean
  missing: boolean
}

export type LayoutNode = Span & {
  kind: 'node'
  parent: LayoutNode | null
  name: string
  block?: string
  part?: string
  options: ContainerOptions
  unknown: readonly UnknownOption[]
  tag: string
  attributes: Attributes
  before: string
  after: string
  openTo: number
  closeFrom: number
  children: readonly LayoutChild[]
}

export type LayoutChild = LayoutNode | LayoutPiece

export type Layout = Span & {
  id: number
  node: LayoutNode
  pieces: readonly LayoutPiece[]
}

export type ActiveLayout = {
  layout: Layout
  piece: LayoutPiece
  shown: Span
}

export type Layouts = {
  layouts: readonly Layout[]
  active: ActiveLayout | null
  raw: number | null
  entered: boolean
  paused: boolean
}

export const NO_LAYOUTS: Layouts = {
  layouts: [],
  active: null,
  raw: null,
  entered: false,
  paused: false,
}

export const showLayoutSource = StateEffect.define<number>({
  map: (id) => id,
})
export const layoutEdit = Annotation.define<true>()
export const pauseLayout = StateEffect.define<boolean>()

export const liveLayouts = Facet.define<Layouts, Layouts>({
  combine: (values) => values[0] ?? NO_LAYOUTS,
})

export const layoutContainers = Facet.define<
  Containers | undefined,
  Containers | undefined
>({ combine: (values) => values[0] })

export const isBlockNode = (node: LayoutNode): boolean =>
  node.block === undefined

export function readLayout(
  doc: Text,
  tokens: readonly Token[],
  start: number,
  sourceOf: (source: string) => string,
  containers: Containers | undefined,
): { layout: Omit<Layout, 'id'>; end: number } {
  const pieces: LayoutPiece[] = []
  const lineStart = (line: number) => doc.line(line + 1).from
  const lineEnd = (line: number) => doc.line(line).to
  const isBlank = (line: number) => !doc.line(line + 1).text.trim()

  function piece(parent: LayoutNode, from: number, to: number): LayoutPiece {
    const made: LayoutPiece = {
      kind: 'piece',
      parent,
      from: lineStart(from),
      to: lineEnd(to),
      source: '',
      gap: false,
      missing: false,
    }
    made.source = sourceOf(doc.sliceString(made.from, made.to).trim())
    pieces.push(made)
    return made
  }

  function read(at: number, parent: LayoutNode | null) {
    const open = tokens[at]!
    const { level } = open
    const meta = open.meta as ContainerNode
    const [first, last] = open.map!
    const node: LayoutNode = {
      kind: 'node',
      parent,
      name: meta.name,
      block: meta.parent?.name,
      part: meta.parent
        ? undefined
        : containerNamed(meta.name, containers)?.part?.name,
      options: meta.options,
      unknown: unknownOptions(meta, containers),
      tag: open.tag,
      attributes: open.attrs ?? [],
      before: tokens[at + 1]!.content,
      after: '',
      from: lineStart(first),
      to: lineEnd(last),
      openTo: lineEnd(first + 1),
      closeFrom: lineStart(last - 1),
      children: [],
    }
    const children: LayoutChild[] = []
    const each = node.part !== undefined
    const inner = level + 1
    let next = first + 1
    let looseFrom: number | null = null

    function endLoose(to: number) {
      if (each) {
        if (looseFrom !== null) children.push(piece(node, looseFrom, to))
      } else if (next < to) {
        let blank = true
        for (let line = next; blank && line < to; line++) blank = isBlank(line)
        const made = piece(node, next, to)
        made.gap = blank
        children.push(made)
      }
      looseFrom = null
    }

    let i = at + 1
    for (
      ;
      tokens[i]!.type !== 'container_close' || tokens[i]!.level !== level;
    ) {
      const token = tokens[i]!
      if (token.level === inner && token.map && token.nesting >= 0) {
        if (token.type === 'container_open') {
          endLoose(token.map[0])
          const child = read(i, node)
          children.push(child.node)
          next = token.map[1]
          i = child.end + 1
          continue
        }
        if (each) {
          endLoose(token.map[0])
          looseFrom = token.map[0]
        }
      }
      i++
    }
    node.after = tokens[i - 1]!.content
    endLoose(last - 1)
    if (!children.length) {
      const made: LayoutPiece = {
        kind: 'piece',
        parent: node,
        from: node.openTo,
        to: node.openTo,
        source: '',
        gap: false,
        missing: true,
      }
      if (next < last - 1) {
        made.from = lineStart(next)
        made.to = lineEnd(last - 1)
        made.missing = false
      }
      pieces.push(made)
      children.push(made)
    } else if (children.length === 1 && children[0]!.kind === 'piece')
      children[0].gap = false
    node.children = children
    return { node, end: i }
  }

  const { node, end } = read(start, null)
  return { layout: { from: node.from, to: node.to, node, pieces }, end }
}

export function moveLayouts(
  layouts: readonly Layout[],
  changes: ChangeDesc,
  doc: Text,
  sourceOf: (source: string) => string,
): Layout[] {
  return layouts.flatMap((layout) => {
    if (!changes.touchesRange(0, layout.to)) return [layout]
    const pieces: LayoutPiece[] = []
    const start = (pos: number) => changes.mapPos(pos, -1)
    const end = (pos: number) => changes.mapPos(pos, 1)
    let broken = false

    function movePiece(piece: LayoutPiece, parent: LayoutNode): LayoutPiece {
      const from = start(piece.from)
      const to = piece.missing ? from : end(piece.to)
      const moved = {
        ...piece,
        parent,
        from,
        to,
        source: changes.touchesRange(piece.from, piece.to)
          ? sourceOf(doc.sliceString(from, to).trim())
          : piece.source,
      }
      pieces.push(moved)
      return moved
    }

    function move(node: LayoutNode, parent: LayoutNode | null): LayoutNode {
      const moved: LayoutNode = {
        ...node,
        parent,
        from: start(node.from),
        to: end(node.to),
        openTo: changes.mapPos(node.openTo, -1),
        closeFrom: changes.mapPos(node.closeFrom, 1),
      }
      broken ||=
        changes.touchesRange(node.from, node.openTo - 1) !== false ||
        changes.touchesRange(node.closeFrom + 1, node.to) !== false
      moved.children = node.children.map((child) =>
        child.kind === 'node' ? move(child, moved) : movePiece(child, moved),
      )
      return moved
    }

    const node = move(layout.node, null)
    return broken
      ? []
      : [{ id: layout.id, from: node.from, to: node.to, node, pieces }]
  })
}

export const layoutAt = ({ layouts }: Layouts, pos: number) =>
  layouts.find(({ from, to }) => from <= pos && pos <= to)

export const pieceAt = ({ pieces }: Layout, pos: number) =>
  pieces.find(({ from, to, missing }) => !missing && from <= pos && pos <= to)

export function shownSpan(
  { doc }: EditorState,
  piece: LayoutPiece,
  held: Span,
): Span {
  let first = doc.lineAt(piece.from).number
  let last = doc.lineAt(piece.to).number
  const heldFirst = doc.lineAt(held.from).number
  const heldLast = doc.lineAt(held.to).number
  while (first < heldFirst && !doc.line(first).text.trim()) first++
  while (last > heldLast && last > first && !doc.line(last).text.trim()) last--
  return { from: doc.line(first).from, to: doc.line(last).to }
}

function activeIn(
  state: EditorState,
  layouts: readonly Layout[],
): ActiveLayout | null {
  const { from, to } = state.selection.main
  const layout = layouts.find((at) => at.from <= from && to <= at.to)
  const piece = layout && pieceAt(layout, from)
  if (!piece || to > piece.to) return null
  return { layout, piece, shown: shownSpan(state, piece, { from, to }) }
}

export function followLayouts(
  before: Layouts,
  layouts: readonly Layout[],
  { state, effects, docChanged, selection }: Transaction,
  focused: boolean,
  typed: boolean,
): Layouts {
  const { head } = state.selection.main
  const layout = layouts.find(({ from, to }) => from <= head && head <= to)
  let { raw, paused } = before
  if (docChanged || selection) paused = false
  if (layout?.id !== raw) raw = null
  if (docChanged && typed && layout && !pieceAt(layout, head)) raw = layout.id
  for (const effect of effects) {
    if (effect.is(showLayoutSource)) raw = effect.value
    if (effect.is(pauseLayout)) paused = effect.value
  }
  const entered = before.entered || focused
  const active =
    !entered || paused || state.readOnly || (layout && layout.id === raw)
      ? null
      : activeIn(state, layouts)
  const same =
    active &&
    before.active?.layout === active.layout &&
    before.active.piece === active.piece &&
    before.active.shown.from === active.shown.from &&
    before.active.shown.to === active.shown.to
  const next = {
    layouts,
    active: same ? before.active : active,
    raw,
    entered,
    paused,
  }
  return next.layouts === before.layouts &&
    next.active === before.active &&
    raw === before.raw &&
    entered === before.entered &&
    paused === before.paused
    ? before
    : next
}

export function blockOf(node: LayoutNode): LayoutNode {
  let at = node
  while (!isBlockNode(at) && at.parent) at = at.parent
  return at
}

export const partsOf = (block: LayoutNode) =>
  block.children.filter(
    (child): child is LayoutNode =>
      child.kind === 'node' && child.block !== undefined,
  )
