import { stripFrontmatter } from '@memomori-app/charon/frontmatter'
import {
  StateEffect,
  StateField,
  type ChangeDesc,
  type EditorState,
  type Text,
} from '@codemirror/state'
import {
  Decoration,
  EditorView,
  keymap,
  ViewPlugin,
  type Command,
  type DecorationSet,
} from '@codemirror/view'
import {
  BLOCK_CLASS,
  drawingRound,
  DrawnWidget,
  type DrawnKind,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  isRevealed,
  revealChanged,
  type Span,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { sharedSyntax } from '@memomori-app/shade/markdown/lib/codemirror/live-view/syntax'

type BlockKind = Exclude<DrawnKind, 'inline'>
export type Block = Span & { kind: BlockKind }

const MAY_HOLD_BLOCK_RE =
  /\$\$|\\\[|```|~~~|!\[|\[!|\|\s*:?-|-:?\s*\||^ {0,3}<[a-z]/im
const IMAGE_LINE_RE = /^!\[[^\]\n]*\]\([^)\n]+\)(\{[^}\n]*\})?$/
const CALLOUT_RE = /^\s*>\s*\[![a-z][\w-]*\]/i
const VOID_TAGS = new Set(
  'area base br col embed hr img input link meta source track wbr'.split(' '),
)

function openTags(html: string): number {
  let open = 0
  const tags = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .matchAll(/<(\/?)([a-z][\w-]*)\b[^>]*?(\/?)>/gi)
  for (const [, close, name, closed] of tags) {
    if (closed || VOID_TAGS.has(name!.toLowerCase())) continue
    open += close ? -1 : 1
  }
  return open
}

function blockKind(
  type: string,
  info: string,
  source: string,
  fences: ReadonlySet<string>,
): BlockKind | null {
  switch (type) {
    case 'math_block':
      return 'math'
    case 'table_open':
      return 'table'
    case 'embed':
      return 'image'
    case 'paragraph_open':
      return IMAGE_LINE_RE.test(source.trim()) ? 'image' : null
    case 'blockquote_open':
      return CALLOUT_RE.test(source) ? 'callout' : null
    case 'fence':
      return fences.has(info.trim().split(/\s+/)[0]!) ? 'fence' : null
    case 'html_block':
      return source.trimStart().startsWith('<!--') ? null : 'html'
    default:
      return null
  }
}

export function noteBlocks(doc: Text, fences: ReadonlySet<string>): Block[] {
  const text = doc.toString()
  if (!MAY_HOLD_BLOCK_RE.test(text)) return []
  const tokens = sharedSyntax()
    .parse(stripFrontmatter(text), { headingsOnly: true })
    .filter(({ level, map }) => level === 0 && map)
  const blocks: Block[] = []
  for (let i = 0; i < tokens.length; i++) {
    const { type, info, map } = tokens[i]!
    const first = map![0] + 1
    let last = map![1]
    const { from } = doc.line(first)
    const kind = blockKind(
      type,
      info,
      doc.sliceString(from, doc.line(last).to),
      fences,
    )
    if (!kind) continue
    if (kind === 'html') {
      let open = openTags(tokens[i]!.content)
      let end = i
      while (open > 0 && ++end < tokens.length)
        if (tokens[end]!.type === 'html_block')
          open += openTags(tokens[end]!.content)
      if (open !== 0) continue
      i = end
      last = tokens[end]!.map![1]
    }
    while (last > first && !doc.line(last).text.trim()) last--
    blocks.push({ from, to: doc.line(last).to, kind })
  }
  return blocks
}

type BlockState = {
  blocks: readonly Block[]
  stale: boolean
  decorations: DecorationSet
}
export type BlockField = StateField<BlockState>

const PARSE_WHILE_TYPING = 20_000
const PARSE_AFTER_MS = 150
const parseBlocks = StateEffect.define<null>()

function moveBlocks(
  blocks: readonly Block[],
  changes: ChangeDesc,
  doc: Text,
): Block[] {
  return blocks.flatMap(({ from, to, kind }) => {
    const moved = {
      from: changes.mapPos(from, -1),
      to: changes.mapPos(to, 1),
      kind,
    }
    return moved.from < moved.to &&
      doc.lineAt(moved.from).from === moved.from &&
      doc.lineAt(moved.to).to === moved.to
      ? [moved]
      : []
  })
}

export function drawnBlockField(
  draw: DrawSource,
  fences: ReadonlySet<string>,
): BlockField {
  function show(
    state: EditorState,
    blocks: readonly Block[],
    stale = false,
  ): BlockState {
    const round = state.field(drawingRound)
    return {
      blocks,
      stale,
      decorations: Decoration.set(
        blocks.flatMap(({ from, to, kind }) => {
          const source = state.sliceDoc(from, to)
          const widget = new DrawnWidget(source, kind, round, draw)
          if (!isRevealed(state, from, to))
            return [Decoration.replace({ widget, block: true }).range(from, to)]
          return kind === 'image'
            ? [Decoration.widget({ widget, block: true, side: 1 }).range(to)]
            : []
        }),
      ),
    }
  }

  return StateField.define<BlockState>({
    create: (state) => show(state, noteBlocks(state.doc, fences)),
    update(value, tr) {
      const { state, startState, docChanged } = tr
      const parses = tr.effects.some((effect) => effect.is(parseBlocks))
      if (
        parses ||
        (docChanged &&
          (state.doc.length < PARSE_WHILE_TYPING ||
            startState.doc.length < PARSE_WHILE_TYPING))
      )
        return show(state, noteBlocks(state.doc, fences))
      if (docChanged)
        return show(
          state,
          moveBlocks(value.blocks, tr.changes, state.doc),
          true,
        )
      const redrawn =
        startState.field(drawingRound, false) !== state.field(drawingRound)
      const toggled =
        !redrawn &&
        revealChanged(startState, state) &&
        value.blocks.some(
          ({ from, to }) =>
            isRevealed(startState, from, to) !== isRevealed(state, from, to),
        )
      return redrawn || toggled ? show(state, value.blocks, value.stale) : value
    },
    provide: (field) =>
      EditorView.decorations.from(field, ({ decorations }) => decorations),
  })
}

export function parseWhenIdle(field: BlockField) {
  return ViewPlugin.define((view) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    return {
      update({ docChanged, state }) {
        if (!docChanged) return
        clearTimeout(timer)
        if (!state.field(field).stale) return
        timer = setTimeout(
          () => view.dispatch({ effects: parseBlocks.of(null) }),
          PARSE_AFTER_MS,
        )
      },
      destroy: () => clearTimeout(timer),
    }
  })
}

function enterBlock(field: BlockField, forward: boolean): Command {
  return (view) => {
    const { state } = view
    const { main, ranges } = state.selection
    if (ranges.length > 1 || !main.empty) return false
    const { head } = view.moveVertically(main, forward)
    const [from, to] = forward ? [main.head, head] : [head, main.head]
    const skipped = state
      .field(field)
      .blocks.filter((block) => from < block.from && block.to < to)
      .at(forward ? 0 : -1)
    if (!skipped) return false
    view.dispatch({
      selection: {
        anchor: forward ? skipped.from : state.doc.lineAt(skipped.to).from,
      },
      scrollIntoView: true,
      userEvent: 'select',
    })
    return true
  }
}

export function blockKeys(field: BlockField) {
  return keymap.of([
    { key: 'ArrowDown', run: enterBlock(field, true) },
    { key: 'ArrowUp', run: enterBlock(field, false) },
  ])
}

const CELL_EDGE_RE = /\\.|!?\[\[[^[\]\n]+\]\]|\|/g

export function cellEnd(row: string, column: number): number {
  const edges = [...row.matchAll(CELL_EDGE_RE)].flatMap(({ 0: mark, index }) =>
    mark === '|' ? [index] : [],
  )
  if (!/^\s*\|/.test(row)) edges.unshift(-1)
  const start = (edges[column] ?? row.length - 1) + 1
  const cell = row.slice(start, edges[column + 1])
  return (
    start + (cell.trim() ? cell.trimEnd().length : Math.min(1, cell.length))
  )
}

function caretFor({ doc }: EditorState, block: Block, target: Element) {
  const cell = target.closest('td, th')
  const row = cell?.closest('tr')
  if (block.kind !== 'table' || !cell || !row) return block.from
  const { rowIndex } = row as HTMLTableRowElement
  const first = doc.lineAt(block.from).number
  const line = doc.line(first + (rowIndex === 0 ? 0 : rowIndex + 1))
  return (
    line.from + cellEnd(line.text, (cell as HTMLTableCellElement).cellIndex)
  )
}

export function blockClicks(field: BlockField) {
  const blockAt = (view: EditorView, event: MouseEvent) => {
    if (event.button !== 0 || view.state.readOnly) return null
    const { target } = event
    const el = target instanceof Element && target.closest(`.${BLOCK_CLASS}`)
    if (!el) return null
    const pos = view.posAtDOM(el)
    const block = view.state
      .field(field)
      .blocks.find(({ from, to }) => from <= pos && pos <= to)
    return block ? caretFor(view.state, block, target) : null
  }

  return EditorView.domEventHandlers({
    mousedown: (event, view) => blockAt(view, event) !== null,
    click(event, view) {
      const anchor = blockAt(view, event)
      if (anchor === null) return false
      view.focus()
      view.dispatch({ selection: { anchor }, userEvent: 'select.pointer' })
      return true
    },
  })
}
