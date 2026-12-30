import { stripFrontmatter } from '@memomori-app/charon/frontmatter'
import { deleteCharBackward } from '@codemirror/commands'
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
  INTERACTIVE,
  type DrawnKind,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  isRevealed,
  revealChanged,
  revealSpans,
  type Span,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import {
  NO_REFERENCES,
  referencesFrom,
  withReferences,
  type ParseEnv,
  type References,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import { clickedAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/steady-scroll'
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

function quotePrefix(line: string, quotes: number): number {
  let i = 0
  for (let q = 0; q < quotes; q++) {
    let j = i
    while (j < line.length && (line[j] === ' ' || line[j] === '\t')) j++
    if (line[j] !== '>') break
    i = j + 1
    if (line[i] === ' ') i++
  }
  return i
}

function leadingIndent(line: string): number {
  let i = 0
  while (i < line.length && (line[i] === ' ' || line[i] === '\t')) i++
  return i
}

function unwrap(raw: string, quotes: number) {
  const lines = raw
    .split('\n')
    .map((line) => line.slice(quotePrefix(line, quotes)))
  const indent = leadingIndent(lines[0]!)
  if (indent === 0) return { indent: 0, lines }
  return {
    indent,
    lines: lines.map((line) => {
      let i = 0
      while (
        i < indent &&
        i < line.length &&
        (line[i] === ' ' || line[i] === '\t')
      )
        i++
      return line.slice(i)
    }),
  }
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
const BLOCK_SYNTAX_CHAR_RE = /[$\\`~|\-=:![\]><]/
const LIST_MARKER_RE = /^[ \t]*(?:[-*+]|\d+[.)])(?:[ \t]|$)/

function firstBlockEndingAtOrAfter(
  blocks: readonly Block[],
  pos: number,
): number {
  let lo = 0
  let hi = blocks.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (blocks[mid]!.to < pos) lo = mid + 1
    else hi = mid
  }
  return lo
}

function blockOverlaps(
  blocks: readonly Block[],
  from: number,
  to: number,
): boolean {
  const i = firstBlockEndingAtOrAfter(blocks, from)
  return i < blocks.length && blocks[i]!.from <= to
}

function findBlockAt(blocks: readonly Block[], pos: number): Block | undefined {
  const i = firstBlockEndingAtOrAfter(blocks, pos)
  const block = blocks[i]
  return block && block.from <= pos ? block : undefined
}

function isPlainProseLine(text: string): boolean {
  return (
    text.trim().length > 0 &&
    !BLOCK_SYNTAX_CHAR_RE.test(text) &&
    !LIST_MARKER_RE.test(text)
  )
}

function canShiftPlainEdit(
  startState: EditorState,
  state: EditorState,
  changes: ChangeDesc,
  blocks: readonly Block[],
): boolean {
  if (startState.doc.lines !== state.doc.lines) return false
  let rangeCount = 0
  let fromA = 0
  let toA = 0
  let fromB = 0
  changes.iterChangedRanges((a0, a1, b0) => {
    rangeCount++
    fromA = a0
    toA = a1
    fromB = b0
  })
  if (rangeCount !== 1) return false
  const oldLine = startState.doc.lineAt(fromA)
  if (toA > oldLine.to) return false
  const newLine = state.doc.lineAt(fromB)
  if (!isPlainProseLine(oldLine.text) || !isPlainProseLine(newLine.text))
    return false
  return !blockOverlaps(
    blocks,
    Math.max(0, oldLine.from - 1),
    Math.min(startState.doc.length, oldLine.to + 1),
  )
}

function shiftBlocks(
  blocks: readonly Block[],
  changes: ChangeDesc,
): readonly Block[] {
  if (blocks.length === 0) return blocks
  let firstChanged = blocks.length
  changes.iterChangedRanges((fromA) => {
    const i = firstBlockEndingAtOrAfter(blocks, fromA)
    if (i < firstChanged) firstChanged = i
  })
  if (firstChanged >= blocks.length) return blocks
  const next = blocks.slice(0, firstChanged)
  for (let i = firstChanged; i < blocks.length; i++) {
    const block = blocks[i]!
    next.push({
      ...block,
      from: changes.mapPos(block.from, -1),
      to: changes.mapPos(block.to, 1),
    })
  }
  return next
}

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

function isPicked({ selection }: EditorState, { kind, from, to }: Block) {
  return (
    kind === 'image' &&
    selection.ranges.some((range) => range.from <= from && to <= range.to)
  )
}

const wholeBlock = ({ from, to }: Span) => ({ anchor: from, head: to })

export type EmbedSource = 'caret' | 'editable'

const keepsEmbedSource = (state: EditorState, embedSource: EmbedSource) =>
  embedSource === 'editable' && state.facet(EditorView.editable)

function anyShownBlockChanged(
  blocks: readonly Block[],
  startState: EditorState,
  state: EditorState,
  showsSource: (s: EditorState, block: Block) => boolean,
): boolean {
  const ranges: Span[] = [
    ...revealSpans(startState),
    ...revealSpans(state),
    ...startState.selection.ranges,
    ...state.selection.ranges,
  ]
  for (let r = 0; r < ranges.length; r++) {
    const range = ranges[r]!
    for (
      let i = firstBlockEndingAtOrAfter(blocks, range.from);
      i < blocks.length && blocks[i]!.from <= range.to;
      i++
    ) {
      const block = blocks[i]!
      if (showsSource(startState, block) !== showsSource(state, block))
        return true
    }
  }
  return false
}

export function drawnBlockField(
  draw: DrawSource,
  fences: ReadonlySet<string>,
  embedSource: EmbedSource,
): BlockField {
  function showsSource(state: EditorState, block: Block) {
    if (block.kind === 'image' && keepsEmbedSource(state, embedSource))
      return true
    return !isPicked(state, block) && isRevealed(state, block.from, block.to)
  }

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
        blocks.flatMap((block) => {
          const { from, to, kind, source, indent } = block
          const widget = new DrawnWidget(source, kind, round, draw, indent)
          if (!showsSource(state, block))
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
      if (parses) return show(state, noteBlocks(state.doc, fences))
      if (docChanged) {
        if (
          !value.stale &&
          canShiftPlainEdit(startState, state, tr.changes, value.blocks)
        ) {
          const blocks = shiftBlocks(value.blocks, tr.changes)
          const redrawn =
            startState.field(drawingRound, false) !== state.field(drawingRound)
          if (!redrawn) {
            return {
              blocks,
              references: value.references,
              stale: false,
              decorations: value.decorations.map(tr.changes),
            }
          }
          return show(state, { blocks, references: value.references })
        }
        if (
          state.doc.length < PARSE_WHILE_TYPING ||
          startState.doc.length < PARSE_WHILE_TYPING
        )
          return show(state, noteBlocks(state.doc, fences))
        return show(
          state,
          {
            blocks: moveBlocks(value, tr.changes, state.doc),
            references: value.references,
          },
          true,
        )
      }
      const redrawn =
        startState.field(drawingRound, false) !== state.field(drawingRound)
      if (redrawn) return show(state, value, value.stale)
      const embedModeChanged =
        keepsEmbedSource(startState, embedSource) !==
        keepsEmbedSource(state, embedSource)
      if (embedModeChanged) {
        return value.blocks.some(
          (block) =>
            showsSource(startState, block) !== showsSource(state, block),
        )
          ? show(state, value, value.stale)
          : value
      }
      const toggled =
        (tr.selection !== undefined || revealChanged(startState, state)) &&
        anyShownBlockChanged(value.blocks, startState, state, showsSource)
      return toggled ? show(state, value, value.stale) : value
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

function selectBeside(field: BlockField, forward: boolean): Command {
  return ({ state, dispatch }) => {
    const { main, ranges } = state.selection
    if (state.readOnly || ranges.length > 1 || !main.empty) return false
    const block = state
      .field(field)
      .blocks.find(
        ({ kind, from, to }) =>
          kind === 'image' &&
          (forward ? from - 1 === main.head : to + 1 === main.head),
      )
    if (!block) return false
    dispatch(
      state.update({
        selection: wholeBlock(block),
        scrollIntoView: true,
        userEvent: 'select',
      }),
    )
    return true
  }
}

const TEXT_FIELD =
  'textarea, select, input:not([type="range"], [type="checkbox"], [type="button"])'

export function embedControls(field: BlockField) {
  return ViewPlugin.define((view) => {
    const { contentDOM } = view
    const { ownerDocument } = contentDOM
    const controller = new AbortController()
    const options = { capture: true, signal: controller.signal }
    let held = false

    function embedAt(target: EventTarget | null) {
      const block = editableBlockAt(view, field, target)
      return block?.kind === 'image' ? block : undefined
    }

    function heldEmbed() {
      if (view.state.readOnly || !held) return
      return view.state
        .field(field)
        .blocks.find((block) => isPicked(view.state, block))
    }

    function pick(block: Block) {
      view.dispatch({ selection: wholeBlock(block), userEvent: 'select' })
    }

    ownerDocument.addEventListener(
      'pointerdown',
      () => {
        held = false
      },
      options,
    )
    contentDOM.addEventListener(
      'click',
      ({ target }) => {
        if (!(target instanceof Element)) return
        if (!target.closest(INTERACTIVE) || target.closest('a')) return
        const block = embedAt(target)
        if (!block) return
        held = true
        if (!isPicked(view.state, block)) pick(block)
      },
      options,
    )
    ownerDocument.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Backspace' && event.key !== 'Delete') return
        const { target } = event
        if (!(target instanceof Element) || target.closest(TEXT_FIELD)) return
        const block =
          target === ownerDocument.body ? heldEmbed() : embedAt(target)
        if (!block) return
        event.preventDefault()
        event.stopPropagation()
        if (!isPicked(view.state, block)) return pick(block)
        held = false
        deleteCharBackward(view)
        view.focus()
      },
      options,
    )

    return { destroy: () => controller.abort() }
  })
}

export function blockKeys(field: BlockField) {
  return keymap.of([
    { key: 'Backspace', run: selectBeside(field, false) },
    { key: 'Delete', run: selectBeside(field, true) },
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

function blockAtElement(view: EditorView, field: BlockField, el: HTMLElement) {
  return findBlockAt(view.state.field(field).blocks, view.posAtDOM(el))
}

function editableBlockAt(
  view: EditorView,
  field: BlockField,
  target: EventTarget | null,
) {
  if (view.state.readOnly || !(target instanceof Element)) return
  const el = target.closest<HTMLElement>(`.${BLOCK_CLASS}`)
  if (!el || !view.contentDOM.contains(el)) return
  return blockAtElement(view, field, el)
}

function selectionFor(
  state: EditorState,
  block: Block,
  target: Element,
): { anchor: number; head?: number } {
  const { doc } = state
  if (block.kind === 'image')
    return isPicked(state, block) ? { anchor: block.to } : wholeBlock(block)
  const cell = target.closest('td, th')
  const row = cell?.closest('tr')
  if (block.kind !== 'table' || !cell || !row) return { anchor: block.from }
  const { rowIndex } = row as HTMLTableRowElement
  const first = doc.lineAt(block.from).number
  const line = doc.line(first + (rowIndex === 0 ? 0 : rowIndex + 1))
  const start = quotePrefix(line.text, block.quotes)
  return {
    anchor:
      line.from +
      start +
      cellEnd(line.text.slice(start), (cell as HTMLTableCellElement).cellIndex),
  }
}

function clickedY(target: Element, lineHeight: number) {
  const cell = target.closest('td, th')
  if (!cell)
    return (
      target.closest(`.${BLOCK_CLASS}`)!.getBoundingClientRect().top +
      lineHeight / 2
    )
  const text = document.createRange()
  text.selectNodeContents(cell)
  const { top, bottom } =
    [...text.getClientRects()].at(-1) ?? cell.getBoundingClientRect()
  return (top + bottom) / 2
}

export function blockClicks(field: BlockField) {
  const selectionAt = (view: EditorView, { button, target }: MouseEvent) => {
    const block = button === 0 && editableBlockAt(view, field, target)
    return block ? selectionFor(view.state, block, target as Element) : null
  }

  return EditorView.domEventHandlers({
    mousedown: (event, view) => selectionAt(view, event) !== null,
    click(event, view) {
      const selection = selectionAt(view, event)
      if (selection === null) return false
      const annotations =
        selection.head === undefined
          ? clickedAt.of(
              clickedY(event.target as Element, view.defaultLineHeight),
            )
          : []
      view.focus()
      view.dispatch({ selection, annotations, userEvent: 'select.pointer' })
      return true
    },
  })
}
