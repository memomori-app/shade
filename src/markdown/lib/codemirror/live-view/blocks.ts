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
import {
  NO_REFERENCES,
  referencesFrom,
  withReferences,
  type ParseEnv,
  type References,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import { sharedSyntax } from '@memomori-app/shade/markdown/lib/codemirror/live-view/syntax'

type BlockKind = Exclude<DrawnKind, 'inline'>
export type Block = Span & {
  kind: BlockKind
  quotes: number
  indent: number
  source: string
}

const MAY_HOLD_BLOCK_RE =
  /\$\$|\\\[|```|~~~|!\[|\[!|\|\s*:?-|-:?\s*\||^ {0,3}<[a-z]|^[ \t>]*\[[^\]\n]+\]:/im
const IMAGE_LINE_RE = /^!\[[^\]\n]*\]\([^)\n]+\)(\{[^}\n]*\})?$/
const CALLOUT_RE = /^\s*>\s*\[![a-z][\w-]*\]/i
const NESTED_KINDS = new Set<BlockKind | null>([
  'math',
  'table',
  'fence',
  'callout',
])
const REFERRING_KINDS = new Set<BlockKind>(['table', 'callout', 'html'])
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

const quotePrefix = (line: string, quotes: number) =>
  new RegExp(`^(?:[ \\t]*> ?){0,${quotes}}`).exec(line)![0].length

function unwrap(raw: string, quotes: number) {
  const lines = raw
    .split('\n')
    .map((line) => line.slice(quotePrefix(line, quotes)))
  const indent = /^[ \t]*/.exec(lines[0]!)![0].length
  const outdent = new RegExp(`^[ \\t]{0,${indent}}`)
  return { indent, lines: lines.map((line) => line.replace(outdent, '')) }
}

function drawnSource(
  raw: string,
  { kind, quotes, indent }: Pick<Block, 'kind' | 'quotes' | 'indent'>,
  references: References,
): string {
  const source =
    quotes > 0 || indent > 0
      ? unwrap(raw, quotes)
          .lines.map((line) => '> '.repeat(quotes) + line)
          .join('\n')
      : raw
  return REFERRING_KINDS.has(kind) ? withReferences(source, references) : source
}

type NoteBlocks = { blocks: readonly Block[]; references: References }

export function noteBlocks(doc: Text, fences: ReadonlySet<string>): NoteBlocks {
  const text = doc.toString()
  if (!MAY_HOLD_BLOCK_RE.test(text))
    return { blocks: [], references: NO_REFERENCES }
  const env: ParseEnv & { headingsOnly: true } = { headingsOnly: true }
  const tokens = sharedSyntax().parse(stripFrontmatter(text), env)
  const references = referencesFrom(env)
  const blocks: Block[] = []
  const itemStarts: number[] = []
  let quotes = 0
  let drawnTo = 0

  function add(i: number) {
    const { type, info, level, map, content } = tokens[i]!
    if (!map || map[0] < drawnTo) return
    const nested = level > 0
    if (nested && itemStarts.includes(map[0])) return
    const first = map[0] + 1
    let last = map[1]
    const { from } = doc.line(first)
    const raw = doc.sliceString(from, doc.line(last).to)
    const inner = nested ? unwrap(raw, quotes) : null
    const kind = blockKind(type, info, inner?.lines.join('\n') ?? raw, fences)
    if (!kind || (nested && !NESTED_KINDS.has(kind))) return
    if (kind === 'html') {
      let open = openTags(content)
      let end = i
      while (open > 0 && ++end < tokens.length)
        if (tokens[end]!.type === 'html_block' && tokens[end]!.level === 0) {
          open += openTags(tokens[end]!.content)
          last = tokens[end]!.map![1]
        }
      if (open !== 0) return
    }
    drawnTo = last
    while (last > first && !doc.line(last).text.trim()) last--
    const { to } = doc.line(last)
    const shape = { kind, quotes, indent: inner?.indent ?? 0 }
    blocks.push({
      ...shape,
      from,
      to,
      source: drawnSource(doc.sliceString(from, to), shape, references),
    })
  }

  for (let i = 0; i < tokens.length; i++) {
    const { type, map } = tokens[i]!
    if (type === 'footnote_block_open') break
    add(i)
    if (type === 'blockquote_open') quotes++
    if (type === 'blockquote_close') quotes--
    if (type === 'list_item_open') itemStarts.push(map![0])
    if (type === 'list_item_close') itemStarts.pop()
  }
  return { blocks, references }
}

type BlockState = NoteBlocks & {
  stale: boolean
  decorations: DecorationSet
}
export type BlockField = StateField<BlockState>

const PARSE_WHILE_TYPING = 20_000
const PARSE_AFTER_MS = 150
const PAUSE_PER_PARSE = 3
const parseBlocks = StateEffect.define<null>()

function moveBlocks(
  { blocks, references }: NoteBlocks,
  changes: ChangeDesc,
  doc: Text,
): Block[] {
  return blocks.flatMap((block) => {
    const moved = {
      ...block,
      from: changes.mapPos(block.from, -1),
      to: changes.mapPos(block.to, 1),
    }
    if (changes.touchesRange(block.from, block.to))
      moved.source = drawnSource(
        doc.sliceString(moved.from, moved.to),
        block,
        references,
      )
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
    { blocks, references }: NoteBlocks,
    stale = false,
  ): BlockState {
    const round = state.field(drawingRound)
    return {
      blocks,
      references,
      stale,
      decorations: Decoration.set(
        blocks.flatMap(({ from, to, kind, source, indent }) => {
          const widget = new DrawnWidget(source, kind, round, draw, indent)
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
          {
            blocks: moveBlocks(value, tr.changes, state.doc),
            references: value.references,
          },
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
      return redrawn || toggled ? show(state, value, value.stale) : value
    },
    provide: (field) =>
      EditorView.decorations.from(field, ({ decorations }) => decorations),
  })
}

export function parseWhenIdle(field: BlockField) {
  return ViewPlugin.define((view) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let lastParseMs = 0

    function parse() {
      const start = performance.now()
      view.dispatch({ effects: parseBlocks.of(null) })
      lastParseMs = performance.now() - start
    }

    return {
      update({ docChanged, state }) {
        if (!docChanged) return
        clearTimeout(timer)
        if (!state.field(field).stale) return
        timer = setTimeout(
          parse,
          Math.max(PARSE_AFTER_MS, lastParseMs * PAUSE_PER_PARSE),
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
  const start = quotePrefix(line.text, block.quotes)
  return (
    line.from +
    start +
    cellEnd(line.text.slice(start), (cell as HTMLTableCellElement).cellIndex)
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
