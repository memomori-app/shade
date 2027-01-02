import { stripFrontmatter } from '@memomori-app/charon/frontmatter'
import { deleteCharBackward } from '@codemirror/commands'
import {
  StateEffect,
  StateField,
  type ChangeDesc,
  type EditorState,
  type Text,
  type Transaction,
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
  firstEndingAtOrAfter,
  isFocused,
  isRevealed,
  revealChanged,
  revealSpans,
  spanAt,
  type Span,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import {
  NO_REFERENCES,
  referencesFrom,
  withReferences,
  type ParseEnv,
  type References,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import {
  cellEnd,
  gridTables,
  readTable,
  type Table,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  followLayouts,
  layoutEdit,
  layoutContainers,
  liveLayouts,
  moveLayouts,
  NO_LAYOUTS,
  readLayout,
  type Layout,
  type Layouts,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { sourceOffset } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn-position'
import {
  quotePrefix,
  writtenMath,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'
import type { Containers } from '@memomori-app/charon/containers'
import { sharedSyntax } from '@memomori-app/shade/markdown/lib/codemirror/live-view/syntax'

type BlockKind = Exclude<DrawnKind, 'inline'>
export type Block = Span & {
  kind: BlockKind
  quotes: number
  indent: number
  source: string
  table?: Table
}

const MAY_HOLD_BLOCK_RE =
  /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*:::|\$\$|\\\[|```|~~~|!\[|\[!|\|\s*:?-|-:?\s*\||^ {0,3}<[a-z]|^[ \t>]*\[[^\]\n]+\]:/im
const IMAGE_LINE_RE = /^!\[[^\]\n]*\]\([^)\n]+\)(\{[^}\n]*\})?$/
const CALLOUT_RE = /^\s*>\s*\[![a-z][\w-]*\]/i
const NESTED_KINDS = new Set<BlockKind | null>([
  'math',
  'table',
  'fence',
  'callout',
  'layout',
])
const REFERRING_KINDS = new Set<BlockKind>([
  'table',
  'callout',
  'html',
  'layout',
])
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
    case 'container_open':
      return 'layout'
    case 'fence':
      return fences.has(info.trim().split(/\s+/)[0]!) ? 'fence' : null
    case 'html_block':
      return source.trimStart().startsWith('<!--') ? null : 'html'
    default:
      return null
  }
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
  return {
    indent,
    lines: lines.map((line) =>
      line.slice(Math.min(indent, leadingIndent(line))),
    ),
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

type NoteBlocks = {
  blocks: readonly Block[]
  layouts: readonly Omit<Layout, 'id'>[]
  references: References
}

export function noteBlocks(
  doc: Text,
  fences: ReadonlySet<string>,
  containers?: Containers,
): NoteBlocks {
  const text = doc.toString()
  if (!MAY_HOLD_BLOCK_RE.test(text))
    return { blocks: [], layouts: [], references: NO_REFERENCES }
  const env: ParseEnv & { headingsOnly: true } = { headingsOnly: true }
  const tokens = sharedSyntax(containers).parse(stripFrontmatter(text), env)
  const references = referencesFrom(env)
  const blocks: Block[] = []
  const layouts: Omit<Layout, 'id'>[] = []
  const itemStarts: number[] = []
  let quotes = 0
  let drawnTo = 0
  let layoutsTo = 0

  function add(i: number) {
    const { type, info, level, map, meta } = tokens[i]!
    const { content } = tokens[i]!
    if (!map || map[0] < drawnTo) return
    const nested = quotes > 0 || itemStarts.length > 0
    if (type === 'container_open' && (!nested || !meta.closed)) return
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
        if (
          tokens[end]!.type === 'html_block' &&
          tokens[end]!.level === level
        ) {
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
      ...(kind === 'table' &&
        quotes === 0 && { table: readTable(doc, { from, to }) }),
    })
  }

  for (let i = 0; i < tokens.length; i++) {
    const { type, map } = tokens[i]!
    if (type === 'footnote_block_open') break
    if (
      type === 'container_open' &&
      !tokens[i]!.meta.parent &&
      quotes === 0 &&
      itemStarts.length === 0 &&
      map![0] >= layoutsTo &&
      tokens[i]!.meta.closed
    ) {
      layouts.push(
        readLayout(
          doc,
          tokens,
          i,
          (source) => withReferences(source, references),
          containers,
        ).layout,
      )
      layoutsTo = map![1]
    }
    add(i)
    if (type === 'blockquote_open') quotes++
    if (type === 'blockquote_close') quotes--
    if (type === 'list_item_open') itemStarts.push(map![0])
    if (type === 'list_item_close') itemStarts.pop()
  }
  return { blocks, layouts, references }
}

type BlockState = {
  parsed: readonly Block[]
  shown: readonly Block[]
  blocks: readonly Block[]
  layouts: Layouts
  references: References
  tables: readonly Table[]
  stale: boolean
  decorations: DecorationSet
}
type Parsed = Pick<BlockState, 'parsed' | 'layouts' | 'references'>
export type BlockField = StateField<BlockState>

const PARSE_WHILE_TYPING = 20_000
const PARSE_AFTER_MS = 150
const PAUSE_PER_PARSE = 3
export const parseBlocks = StateEffect.define<null>()
const BLOCK_SYNTAX_RE = /[$\\`~|[\]><]|^\s*:::|^[\s\-=:]*$/

function blockOverlaps(
  blocks: readonly Block[],
  from: number,
  to: number,
): boolean {
  const i = firstEndingAtOrAfter(blocks, from)
  return i < blocks.length && blocks[i]!.from <= to
}

function isPlainEdit(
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
  if (BLOCK_SYNTAX_RE.test(oldLine.text) || BLOCK_SYNTAX_RE.test(newLine.text))
    return false
  return !blockOverlaps(
    blocks,
    Math.max(0, oldLine.from - 1),
    Math.min(startState.doc.length, oldLine.to + 1),
  )
}

function moveBlocks(
  { parsed: blocks, references }: Parsed,
  changes: ChangeDesc,
  doc: Text,
): Block[] {
  return blocks.flatMap((block) => {
    const touched = changes.touchesRange(block.from, block.to)
    const moved: Block = {
      ...block,
      from: changes.mapPos(block.from, -1),
      to: changes.mapPos(block.to, 1),
    }
    if (!touched && moved.from === block.from) return [block]
    if (touched)
      moved.source = drawnSource(
        doc.sliceString(moved.from, moved.to),
        block,
        references,
      )
    if (
      moved.from >= moved.to ||
      doc.lineAt(moved.from).from !== moved.from ||
      doc.lineAt(moved.to).to !== moved.to
    )
      return []
    if (!block.table) return [moved]
    if (doc.lineAt(moved.from).number === doc.lineAt(moved.to).number) return []
    return [{ ...moved, table: readTable(doc, moved) }]
  })
}

let layoutIds = 0

const sameHidden = (a: Layouts, b: Layouts) =>
  a.active === b.active && a.raw === b.raw

function hiddenSpans({ layouts, active, raw }: Layouts): Span[] {
  return layouts.flatMap((layout) => {
    if (layout.id === raw) return []
    if (layout !== active?.layout) return [{ from: layout.from, to: layout.to }]
    const { from, to } = active.shown
    return [
      { from: layout.from, to: from - 1 },
      { from: to + 1, to: layout.to },
    ]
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
      let i = firstEndingAtOrAfter(blocks, range.from);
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
    const { from, to } = block.table?.delimiter ?? block
    return !isPicked(state, block) && isRevealed(state, from, to)
  }

  function show(
    state: EditorState,
    { parsed, layouts, references }: Parsed,
    known: readonly Table[] = [],
    stale = false,
  ): BlockState {
    const round = state.field(drawingRound)
    const hidden = hiddenSpans(layouts)
    const shown = hidden.length
      ? parsed.filter(({ from }) => !spanAt(hidden, from))
      : parsed
    const tables = shown.flatMap((block) =>
      block.table && !showsSource(state, block) ? [block.table] : [],
    )
    const covered = hidden.map(
      ({ from, to }): Block => ({
        kind: 'layout',
        quotes: 0,
        indent: 0,
        source: '',
        from,
        to,
      }),
    )
    return {
      parsed,
      shown,
      blocks: covered.length
        ? [...shown, ...covered].toSorted((a, b) => a.from - b.from)
        : shown,
      layouts,
      references,
      stale,
      tables:
        tables.length === known.length &&
        tables.every((table, index) => table === known[index])
          ? known
          : tables,
      decorations: Decoration.set(
        shown.flatMap((block) => {
          const { from, to, kind, source, indent, table } = block
          if (table) return []
          const isPreview = showsSource(state, block)
          const widget = new DrawnWidget(
            source,
            kind,
            round,
            draw,
            indent,
            isPreview,
          )
          if (!isPreview)
            return [Decoration.replace({ widget, block: true }).range(from, to)]
          return kind === 'image'
            ? [Decoration.widget({ widget, block: true, side: 1 }).range(to)]
            : []
        }),
      ),
    }
  }

  function parse(
    state: EditorState,
    known: readonly Pick<Layout, 'id' | 'from'>[],
  ): Parsed {
    const { blocks, layouts, references } = noteBlocks(
      state.doc,
      fences,
      state.facet(layoutContainers),
    )
    return {
      parsed: blocks,
      references,
      layouts: {
        ...NO_LAYOUTS,
        layouts: layouts.map((layout) => ({
          ...layout,
          id: known.find(({ from }) => from === layout.from)?.id ?? ++layoutIds,
        })),
      },
    }
  }

  const follow = (
    value: BlockState,
    { layouts }: Layouts,
    tr: Transaction,
  ): Layouts =>
    followLayouts(
      value.layouts,
      layouts,
      tr,
      isFocused(tr.state) || tr.isUserEvent('select'),
      !tr.annotation(layoutEdit) &&
        ['input', 'delete', 'undo', 'redo'].some((event) =>
          tr.isUserEvent(event),
        ),
    )

  return StateField.define<BlockState>({
    create: (state) => show(state, parse(state, [])),
    update(value, tr) {
      const { state, startState, docChanged } = tr
      const parses = tr.effects.some((effect) => effect.is(parseBlocks))
      if (docChanged || parses) {
        const moved = docChanged
          ? moveLayouts(
              value.layouts.layouts,
              tr.changes,
              state.doc,
              (source) => withReferences(source, value.references),
            )
          : value.layouts.layouts
        const parsesNow =
          parses ||
          ((state.doc.length < PARSE_WHILE_TYPING ||
            startState.doc.length < PARSE_WHILE_TYPING) &&
            !isPlainEdit(startState, state, tr.changes, value.blocks))
        const parsed = parsesNow
          ? parse(
              state,
              value.layouts.layouts.map(({ id, from }) => ({
                id,
                from: tr.changes.mapPos(from, 1),
              })),
            )
          : {
              parsed: moveBlocks(value, tr.changes, state.doc),
              references: value.references,
              layouts: { ...value.layouts, layouts: moved },
            }
        return show(
          state,
          { ...parsed, layouts: follow(value, parsed.layouts, tr) },
          value.tables,
          !parsesNow,
        )
      }
      const layouts = follow(value, value.layouts, tr)
      const redrawn =
        startState.field(drawingRound, false) !== state.field(drawingRound)
      const next = { ...value, layouts }
      if (redrawn || !sameHidden(layouts, value.layouts))
        return show(state, next, value.tables, value.stale)
      const kept = layouts === value.layouts ? value : next
      const embedModeChanged =
        keepsEmbedSource(startState, embedSource) !==
        keepsEmbedSource(state, embedSource)
      if (embedModeChanged) {
        return value.shown.some(
          (block) =>
            showsSource(startState, block) !== showsSource(state, block),
        )
          ? show(state, next, value.tables, value.stale)
          : kept
      }
      const toggled =
        (tr.selection !== undefined || revealChanged(startState, state)) &&
        anyShownBlockChanged(value.shown, startState, state, showsSource)
      return toggled ? show(state, next, value.tables, value.stale) : kept
    },
    provide: (field) => [
      EditorView.decorations.from(field, ({ decorations }) => decorations),
      gridTables.from(field, ({ tables }) => tables),
      liveLayouts.from(field, ({ layouts }) => layouts),
      writtenMath.compute([field], (state) =>
        state.field(field).parsed.filter(({ kind }) => kind === 'math'),
      ),
    ],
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

function blockAtElement(view: EditorView, field: BlockField, el: HTMLElement) {
  return spanAt(view.state.field(field).blocks, view.posAtDOM(el))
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

const calloutTitle = (state: EditorState, { from }: Block) =>
  CALLOUT_RE.exec(state.doc.lineAt(from).text)?.[0].length ?? 0

function contentStart({ doc }: EditorState, { kind, from, to, quotes }: Block) {
  const first = doc.lineAt(from)
  if (kind === 'callout') return first.to
  if (!['fence', 'math', 'html'].includes(kind) || first.to >= to) return from
  const line = doc.line(first.number + 1)
  return line.from + quotePrefix(line.text, quotes)
}

function caretFor(
  { state }: EditorView,
  block: Block,
  el: HTMLElement,
  { clientX: x, clientY: y, target }: MouseEvent,
): number {
  const { doc } = state
  const start = block.kind === 'callout' ? calloutTitle(state, block) : 0
  const offset = sourceOffset(
    el,
    state.sliceDoc(block.from + start, block.to),
    { x, y },
  )
  if (offset !== null) return block.from + start + offset
  const cell = (target as Element).closest('td, th')
  const row = cell?.closest('tr')
  if (block.kind !== 'table' || !cell || !row) return contentStart(state, block)
  const { rowIndex } = row as HTMLTableRowElement
  const first = doc.lineAt(block.from).number
  const line = doc.line(first + (rowIndex === 0 ? 0 : rowIndex + 1))
  const quoted = quotePrefix(line.text, block.quotes)
  return (
    line.from +
    quoted +
    cellEnd(line.text.slice(quoted), (cell as HTMLTableCellElement).cellIndex)
  )
}

export function blockClicks(field: BlockField) {
  let pressed: { block: Block; anchor: number } | null = null
  let opened: { x: number; y: number; pos: number } | null = null

  const blockAt = (view: EditorView, { button, target }: MouseEvent) =>
    button === 0 ? editableBlockAt(view, field, target) : undefined
  const caretAt = (view: EditorView, block: Block, event: MouseEvent) =>
    caretFor(
      view,
      block,
      (event.target as Element).closest<HTMLElement>(`.${BLOCK_CLASS}`)!,
      event,
    )

  return EditorView.domEventHandlers({
    mousedown(event, view) {
      const { detail, clientX: x, clientY: y } = event
      if (detail > 1 && opened && Math.hypot(x - opened.x, y - opened.y) < 5) {
        const { state } = view
        const line = state.doc.lineAt(opened.pos)
        const { from, to } = (detail === 2 && state.wordAt(opened.pos)) || line
        view.dispatch({
          selection: { anchor: from, head: to },
          userEvent: 'select.pointer',
        })
        event.preventDefault()
        return true
      }
      opened = null
      const block = blockAt(view, event)
      pressed =
        block && block.kind !== 'image'
          ? { block, anchor: caretAt(view, block, event) }
          : null
      return block !== undefined
    },
    click(event, view) {
      const block = blockAt(view, event)
      if (!block) return false
      let selection: { anchor: number; head?: number }
      if (block.kind === 'image')
        selection = isPicked(view.state, block)
          ? { anchor: block.to }
          : wholeBlock(block)
      else {
        const head = caretAt(view, block, event)
        selection = {
          anchor: pressed?.block === block ? pressed.anchor : head,
          head,
        }
        opened = { x: event.clientX, y: event.clientY, pos: head }
      }
      pressed = null
      view.focus()
      view.dispatch({ selection, userEvent: 'select.pointer' })
      return true
    },
    contextmenu({ target }, view) {
      const block = editableBlockAt(view, field, target)
      if (block?.kind !== 'image' || isPicked(view.state, block)) return false
      view.dispatch({
        selection: { anchor: block.to },
        userEvent: 'select.pointer',
      })
      return false
    },
  })
}
