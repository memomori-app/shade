import { ensureSyntaxTree, syntaxTree } from '@codemirror/language'
import {
  findClusterBreak,
  type EditorState,
  type Range,
  type Text,
} from '@codemirror/state'
import {
  Decoration,
  EditorView,
  ViewPlugin,
  WidgetType,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view'
import { isEscaped } from '@memomori-app/charon/source-scan'
import { EMBED_INLINE_RE, WIKILINK_RE } from '@memomori-app/charon/syntax'
import { refLabel } from '@memomori-app/charon/wiki-target'
import { isInsideNodes } from '@memomori-app/shade/markdown/lib/codemirror/inside-nodes'
import type {
  Block,
  BlockField,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import {
  drawingRound,
  DrawnWidget,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import type { MetadataValue } from '@memomori-app/shade/markdown/lib/metadata'
import {
  gridTables,
  shownCells,
  tableAt,
  unescapePipes,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  plainReferences,
  wikilinkClass,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/wikilink-class'
import { readFrontmatter } from '@memomori-app/shade/markdown/lib/codemirror/live-view/properties'
import { CopyCodeWidget } from '@memomori-app/shade/markdown/lib/codemirror/live-view/copy-code'
import { inlineTokens } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline-tokens'
import {
  definitionOf,
  FOOTNOTE_ATTR,
  referenceLabel,
  type References,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import {
  firstEndingAtOrAfter,
  isRevealed,
  revealChanged,
  type Span,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

export const CODE_CLASS = 'cm-live-code'
export const LINK_CLASS = 'cm-live-link'
export const LINK_ATTR = 'data-live-link'
export const PROPERTY_ATTR = 'data-live-property'
export const PROPERTY_VALUE_ATTR = 'data-live-value'
const TAG_CLASS = `${LINK_CLASS} cm-live-tag`

export type FormatDate = (written: string) => string

type Tree = ReturnType<typeof syntaxTree>
type SyntaxNode = ReturnType<Tree['resolveInner']>

const TYPING_PARSE_MS = 25
const FIRST_PARSE_MS = 200

const OPAQUE_NODES = new Set([
  'Frontmatter',
  'InlineCode',
  'FencedCode',
  'CodeBlock',
  'HTMLBlock',
  'HTMLTag',
  'CommentBlock',
])

const STYLED_DECOS: Record<string, Decoration> = {
  StrongEmphasis: Decoration.mark({ class: 'cm-live-strong' }),
  Emphasis: Decoration.mark({ class: 'cm-live-em' }),
  Strikethrough: Decoration.mark({ class: 'cm-live-strike' }),
  Subscript: Decoration.mark({ class: 'cm-live-sub' }),
  Superscript: Decoration.mark({ class: 'cm-live-sup' }),
  InlineCode: Decoration.mark({ class: 'cm-live-inline-code' }),
}

const MARK_DECO = Decoration.mark({ class: 'cm-live-mark' })
const PLAIN_DECO = Decoration.mark({ class: 'cm-live-plain' })
const INS_DECO = Decoration.mark({ class: 'cm-live-ins' })
const QUOTE_LINE = Decoration.line({ class: 'cm-live-quote' })
const CODE_LINE = Decoration.line({ class: CODE_CLASS })
const FRONTMATTER_LINE = Decoration.line({ class: 'cm-live-frontmatter' })
const FRONTMATTER_BROKEN_LINE = Decoration.line({
  class: 'cm-live-frontmatter-broken',
})
const PROPERTY_KEY_LINE = Decoration.line({
  class: 'cm-live-property-key-line',
})
const PROPERTY_DASH_LINE = Decoration.line({
  class: 'cm-live-property-dash-line',
})
const PROPERTY_VALUE_DECO = Decoration.mark({ class: 'cm-live-property-value' })
const HEADING_LINES: Record<string, Decoration> = {
  '1': Decoration.line({ class: 'cm-live-heading cm-live-h1' }),
  '2': Decoration.line({ class: 'cm-live-heading cm-live-h2' }),
  '3': Decoration.line({ class: 'cm-live-heading cm-live-h3' }),
  '4': Decoration.line({ class: 'cm-live-heading cm-live-h4' }),
  '5': Decoration.line({ class: 'cm-live-heading cm-live-h5' }),
  '6': Decoration.line({ class: 'cm-live-heading cm-live-h6' }),
}

type CheckedReveal = Span & { open: boolean }

function spanContainsPos(spans: readonly Span[], pos: number): boolean {
  const span = spans[firstEndingAtOrAfter(spans, pos + 1)]
  return span !== undefined && span.from <= pos
}

function spanCoversRange(
  spans: readonly Span[],
  from: number,
  to: number,
): boolean {
  const span = spans[firstEndingAtOrAfter(spans, to)]
  return span !== undefined && span.from <= from
}

export const hidden = Decoration.replace({})

export class TextWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly className: string,
    readonly link?: string,
    readonly linkAttr = LINK_ATTR,
  ) {
    super()
  }

  eq(other: TextWidget) {
    return (
      other.text === this.text &&
      other.className === this.className &&
      other.link === this.link &&
      other.linkAttr === this.linkAttr
    )
  }

  toDOM() {
    const el = document.createElement('span')
    el.className = this.className
    el.textContent = this.text
    if (this.link) el.setAttribute(this.linkAttr, this.link)
    return el
  }

  ignoreEvent() {
    return false
  }
}

type CheckboxStates = readonly [off: string, on: string]

const TASK_STATES: CheckboxStates = ['[ ]', '[x]']
const FLAG_STATES: CheckboxStates = ['false', 'true']

class CheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly disabled: boolean,
    readonly label: string,
    readonly states: CheckboxStates,
  ) {
    super()
  }

  eq(other: CheckboxWidget) {
    return (
      other.checked === this.checked &&
      other.disabled === this.disabled &&
      other.label === this.label &&
      other.states === this.states
    )
  }

  toDOM(view: EditorView) {
    const el = document.createElement('input')
    el.type = 'checkbox'
    el.className = 'cm-live-checkbox'
    el.checked = this.checked
    el.disabled = this.disabled
    el.setAttribute('aria-label', this.label)
    let touched = false
    el.addEventListener('mousedown', (event) => event.preventDefault())
    el.addEventListener('pointerdown', ({ pointerType }) => {
      touched = pointerType === 'touch'
    })
    el.addEventListener('change', () => {
      const from = view.posAtDOM(el)
      const [off, on] = this.states
      view.dispatch({
        changes: {
          from,
          to: from + (this.checked ? on : off).length,
          insert: el.checked ? on : off,
        },
        userEvent: 'input',
      })
      if (!touched && this.states === TASK_STATES) view.focus()
    })
    return el
  }
}

const bullet = Decoration.replace({
  widget: new TextWidget('•', 'cm-live-bullet'),
})
const counter = Decoration.mark({ class: 'cm-live-counter' })
const rule = Decoration.replace({ widget: new TextWidget('', 'cm-live-rule') })

export function isOpaque(tree: Tree, pos: number): boolean {
  return isInsideNodes(tree, pos, OPAQUE_NODES)
}

function linkMark(source: string | null, className = LINK_CLASS) {
  return Decoration.mark({
    class: className,
    attributes: source ? { [LINK_ATTR]: source } : {},
  })
}

const propertyKey = Decoration.mark({ class: 'cm-live-property-key' })

function propertyItem(path: string, value: string) {
  return Decoration.mark({
    class: 'cm-live-property-item',
    attributes: { [PROPERTY_ATTR]: path, [PROPERTY_VALUE_ATTR]: value },
  })
}

const unbroken = Decoration.mark({ class: 'cm-live-unbroken' })
const CLOSING_RE = /^[\p{Pe}\p{Pf}.,;:!?'"…、。，．：；！？]+/u
const OPENING_RE = /[\p{Ps}\p{Pi}'"]+$/u

function joinTouching(spans: Span[]): Span[] {
  const joined: { from: number; to: number }[] = []
  for (const { from, to } of spans.toSorted((a, b) => a.from - b.from)) {
    const last = joined.at(-1)
    if (last && from <= last.to) last.to = Math.max(last.to, to)
    else joined.push({ from, to })
  }
  return joined
}

function keepPunctuation(
  doc: Text,
  hiddenRanges: Span[],
  codes: readonly Span[],
): DecorationSet {
  const kept: Span[] = []
  for (const run of joinTouching(hiddenRanges)) {
    const line = doc.lineAt(run.from)
    const before = line.text.slice(0, run.from - line.from)
    const after = line.text.slice(run.to - line.from)
    if (!/\S$/.test(before) || !/^\S/.test(after)) continue
    const closing = CLOSING_RE.exec(after)?.[0].length
    const opening = OPENING_RE.exec(before)?.[0].length
    if (!closing && !opening) continue
    const code = codes.find(({ to }) => to === run.to)
    if (code && code.to - code.from > MAX_UNBROKEN_CODE) continue
    const from = code
      ? code.from - line.from
      : opening
        ? before.length - opening
        : findClusterBreak(before, before.length, false)
    const to = run.to + (closing ?? findClusterBreak(after, 0))
    kept.push({ from: line.from + from, to })
  }
  return Decoration.set(
    joinTouching(kept).map(({ from, to }) => unbroken.range(from, to)),
  )
}

const MAX_UNBROKEN_CODE = 30
const PICKED = Decoration.mark({ class: 'cm-live-picked' })

function pickedIn(filled: readonly Span[], { selection }: EditorState) {
  return Decoration.set(
    filled.flatMap(({ from, to }) =>
      selection.ranges.flatMap((range) => {
        const start = Math.max(from, range.from)
        const end = Math.min(to, range.to)
        return start < end ? [PICKED.range(start, end)] : []
      }),
    ),
    true,
  )
}

const HTML_RE = /<(?!br\s*\/?>)[a-z][\w-]*(\s[^>]*)?>/i
const ATTRIBUTES_RE = /^\{[^{}\n]+\}/
const MARKED_RE = /(==|\+\+)(?=\S)(.+?)(?<=\S)\1/g

const COPY_CODE = Decoration.widget({ widget: new CopyCodeWidget(), side: 1 })

type Built = {
  decorations: DecorationSet
  unbroken: DecorationSet
  filled: readonly Span[]
  checked: CheckedReveal[]
}

function decorate(
  view: EditorView,
  tree: Tree,
  {
    blocks: allBlocks,
    references,
  }: { blocks: readonly Block[]; references: References },
  drawSource: DrawSource,
  formatDate: FormatDate | undefined,
): Built {
  const { state } = view
  const { doc } = state
  const { viewport } = view
  const found: Range<Decoration>[] = []
  const hiddenRanges: Span[] = []
  const codes: Span[] = []
  const filled: Span[] = []
  const tables = state.facet(gridTables)
  const checked: CheckedReveal[] = []
  const revealed = (from: number, to: number) => {
    const open = isRevealed(state, from, to)
    checked.push({ from, to, open })
    return open
  }

  const blocks: Block[] = []
  for (
    let i = firstEndingAtOrAfter(allBlocks, viewport.from);
    i < allBlocks.length && allBlocks[i]!.from <= viewport.to;
    i++
  ) {
    const block = allBlocks[i]!
    if (block.table && tables.includes(block.table)) continue
    if (block.kind !== 'callout' || !revealed(block.from, block.to))
      blocks.push(block)
  }
  const inlineMath: Span[] = []

  const inMath = (pos: number) =>
    spanContainsPos(blocks, pos) || spanContainsPos(inlineMath, pos)
  const hide = (from: number, to: number) => {
    if (from >= to || doc.lineAt(from).to < to) return
    found.push(hidden.range(from, to))
    hiddenRanges.push({ from, to })
  }
  const mark = (decoration: Decoration, from: number, to: number) => {
    if (from < to) found.push(decoration.range(from, to))
  }
  const replace = (widget: WidgetType, from: number, to: number) => {
    found.push(Decoration.replace({ widget }).range(from, to))
  }
  const round = state.field(drawingRound)
  const classOf = state.facet(wikilinkClass)
  const plain = state.facet(plainReferences)
  const draw = (from: number, to: number, definition = '') => {
    const written = state.sliceDoc(from, to)
    const source =
      (tableAt(state, from) ? unescapePipes(written) : written) + definition
    replace(new DrawnWidget(source, 'inline', round, drawSource), from, to)
  }
  const linesOf = function* ({ from, to }: Span) {
    const last = Math.min(to, viewport.to)
    for (let pos = Math.max(from, viewport.from); pos <= last; ) {
      const line = doc.lineAt(pos)
      yield line
      pos = line.to + 1
    }
  }
  const styleLines = (span: Span, decoration: Decoration) => {
    for (const line of linesOf(span)) {
      const block = blocks[firstEndingAtOrAfter(blocks, line.to)]
      const drawn =
        block && block.from <= line.from && !revealed(block.from, block.to)
      if (!drawn) found.push(decoration.range(line.from))
    }
  }
  const pastSpace = (pos: number) =>
    /[ \t]/.test(doc.sliceString(pos, pos + 1)) ? pos + 1 : pos

  const textsOf = function* (): Generator<{ from: number; text: string }> {
    for (const line of linesOf({ from: 0, to: doc.length })) {
      const table = tableAt(state, line.from)
      if (!table) {
        yield line
        continue
      }
      const row = table.rows.find(({ from }) => from === line.from)
      if (!row) continue
      for (const { textFrom, textTo } of shownCells(table, row)) {
        const text = doc.sliceString(textFrom, textTo)
        if (!HTML_RE.test(text) || revealed(textFrom, textTo)) {
          yield { from: textFrom, text }
          continue
        }
        draw(textFrom, textTo)
        inlineMath.push({ from: textFrom, to: textTo })
      }
    }
  }

  for (const line of textsOf()) {
    if (inMath(line.from)) continue
    const inCode = (at: number) => isOpaque(tree, line.from + at)
    for (const token of inlineTokens(line.text, inCode)) {
      const from = line.from + token.from
      const to = line.from + token.to
      const open = revealed(from, to)
      if (token.kind === 'tag') {
        if (plain) continue
        mark(linkMark(open ? null : token.text, TAG_CLASS), from, to)
        continue
      }
      if (token.kind === 'math') inlineMath.push({ from, to })
      if (open) continue
      if (token.kind === 'math') {
        draw(from, to)
      } else {
        replace(new TextWidget(token.text, 'cm-live-emoji'), from, to)
      }
    }

    const matchesOf = function* (pattern: RegExp) {
      for (const match of line.text.matchAll(pattern)) {
        const from = line.from + match.index
        const to = from + match[0].length
        if (!inMath(from) && !inCode(match.index)) yield { match, from, to }
      }
    }

    if (line.text.includes('==') || line.text.includes('++')) {
      for (const { match, from, to } of matchesOf(MARKED_RE)) {
        mark(match[1] === '==' ? MARK_DECO : INS_DECO, from, to)
        if (match[1] === '==') filled.push({ from, to })
        if (revealed(from, to)) continue
        hide(from, from + 2)
        hide(to - 2, to)
      }
    }

    if (line.text.includes('![[')) {
      for (const { match, from, to } of matchesOf(EMBED_INLINE_RE))
        if (!isEscaped(line.text, match.index) && !revealed(from, to))
          draw(from, to)
    }

    if (line.text.includes('[[')) {
      for (const { match, from, to } of matchesOf(WIKILINK_RE)) {
        if (isEscaped(line.text, match.index)) continue
        if (plain) {
          mark(PLAIN_DECO, from, to)
          continue
        }
        const target = unescapePipes(match[1]!)
        const source = unescapePipes(match[0])
        const label = refLabel(target)
        const extra = classOf(target)
        const className = extra ? `${LINK_CLASS} ${extra}` : LINK_CLASS
        if (revealed(from, to)) {
          mark(linkMark(null, className), from, to)
        } else if (label && match[1]!.endsWith(label)) {
          const start = to - 2 - label.length
          hide(from, start)
          mark(linkMark(source, className), start, to - 2)
          hide(to - 2, to)
        } else {
          replace(new TextWidget(label, className, source), from, to)
        }
      }
    }
  }

  function heading(node: SyntaxNode, level: string) {
    styleLines(node, HEADING_LINES[level]!)
    const last = doc.lineAt(node.to)
    if (revealed(doc.lineAt(node.from).from, last.to)) return
    for (const { from, to } of node.getChildren('HeaderMark')) {
      const closing = from > node.from && doc.lineAt(from).from !== from
      hide(
        closing && doc.sliceString(from - 1, from) === ' ' ? from - 1 : from,
        closing ? to : pastSpace(to),
      )
    }
  }

  function styled(node: SyntaxNode) {
    if (inMath(node.from)) return
    mark(STYLED_DECOS[node.name]!, node.from, node.to)
    if (node.name === 'InlineCode') {
      const span = { from: node.from, to: node.to }
      codes.push(span)
      filled.push(span)
    }
    if (revealed(node.from, node.to)) return
    const { firstChild, lastChild } = node
    if (!firstChild || !lastChild || firstChild.from === lastChild.from) return
    hide(firstChild.from, firstChild.to)
    hide(lastChild.from, lastChild.to)
  }

  function definitionFor(node: SyntaxNode) {
    if (doc.sliceString(node.from - 1, node.from) === '[') return null
    const definition = definitionOf(referenceLabel(state, node), references)
    return definition && `\n\n${definition}`
  }

  function footnote(node: SyntaxNode): boolean {
    const label = /^\[\^([^\]\s]+)\]$/.exec(
      state.sliceDoc(node.from, node.to),
    )?.[1]
    if (!label) return false
    const number = references.footnotes.get(label)
    if (
      number !== undefined &&
      !inMath(node.from) &&
      doc.sliceString(node.to, node.to + 1) !== ':' &&
      !revealed(node.from, node.to)
    )
      replace(
        new TextWidget(`[${number}]`, 'cm-live-footnote', label, FOOTNOTE_ATTR),
        node.from,
        node.to,
      )
    return true
  }

  function link(node: SyntaxNode) {
    const [open, close] = node.getChildren('LinkMark')
    if (!open || !close || inMath(node.from)) return
    const definition = node.getChild('URL') ? '' : definitionFor(node)
    if (definition === null) return
    if (revealed(node.from, node.to)) {
      mark(linkMark(null), node.from, node.to)
      return
    }
    hide(open.from, open.to)
    mark(
      linkMark(state.sliceDoc(node.from, node.to) + definition),
      open.to,
      close.from,
    )
    hide(close.from, node.to)
  }

  function listMark(node: SyntaxNode) {
    const item = node.parent
    const task = item?.getChild('Task')?.getChild('TaskMarker')
    if (task) {
      if (revealed(node.from, task.to)) return
      hide(node.from, task.from)
      const checkedTask = /x/i.test(state.sliceDoc(task.from, task.to))
      replace(
        new CheckboxWidget(checkedTask, state.readOnly, 'Done', TASK_STATES),
        task.from,
        task.to,
      )
      return
    }
    if (item?.parent?.name !== 'BulletList') {
      mark(counter, node.from, node.to)
      return
    }
    if (revealed(node.from, node.to)) return
    found.push(bullet.range(node.from, node.to))
  }

  function fencedCode(node: SyntaxNode) {
    styleLines(node, CODE_LINE)
    const { to: end } = doc.lineAt(node.from)
    if (node.getChildren('CodeText').some(({ from, to }) => to > from))
      found.push(COPY_CODE.range(end))
    if (revealed(node.from, node.to)) return
    for (const name of ['CodeMark', 'CodeInfo'])
      for (const { from, to } of node.getChildren(name)) hide(from, to)
    for (const { from, to } of node.getChildren('QuoteMark'))
      hide(from, pastSpace(to))
  }

  function frontmatter(node: SyntaxNode) {
    const end = doc.lineAt(node.to - 1).to
    styleLines({ from: node.from, to: end }, FRONTMATTER_LINE)
    if (node.from !== 0) return
    const { parts, brokenTo } = readFrontmatter(state.sliceDoc(0, node.to))
    if (brokenTo !== null)
      styleLines({ from: 0, to: brokenTo }, FRONTMATTER_BROKEN_LINE)
    if (revealed(0, end)) return
    for (const part of parts) {
      const { from, to } = part
      if (to < viewport.from || from > viewport.to) continue
      if (part.kind === 'key')
        found.push(PROPERTY_KEY_LINE.range(doc.lineAt(from).from))
      else if (part.kind === 'dash')
        found.push(PROPERTY_DASH_LINE.range(doc.lineAt(from).from))
      switch (part.kind) {
        case 'fence':
          if (from === 0) hide(from, to)
          else found.push(rule.range(from, to))
          break
        case 'key':
          mark(propertyKey, from, to)
          hide(to, part.end)
          break
        case 'dash':
        case 'mark':
          hide(from, to)
          break
        case 'item':
          mark(propertyItem(part.path, part.text), from, to)
          filled.push({ from, to })
          break
        case 'value':
          propertyValue(part.path, part.value, from, to)
      }
    }
  }

  function propertyValue(
    path: string,
    value: MetadataValue,
    from: number,
    to: number,
  ) {
    switch (value.kind) {
      case 'flag':
        replace(
          new CheckboxWidget(value.value, state.readOnly, path, FLAG_STATES),
          from,
          to,
        )
        break
      case 'date':
        replace(
          new TextWidget(
            formatDate?.(value.source) ?? value.text,
            'cm-live-property-value',
          ),
          from,
          to,
        )
        break
      case 'link':
        replace(new TextWidget(value.label, LINK_CLASS, value.href), from, to)
        break
      default:
        mark(PROPERTY_VALUE_DECO, from, to)
    }
  }

  tree.iterate({
    from: viewport.from,
    to: viewport.to,
    enter({ node }) {
      if (spanCoversRange(blocks, node.from, node.to)) return false
      const level = /^(?:ATX|Setext)Heading(\d)$/.exec(node.name)?.[1]
      if (level) {
        heading(node, level)
        return true
      }
      if (node.name in STYLED_DECOS) {
        styled(node)
        return node.name !== 'InlineCode'
      }
      switch (node.name) {
        case 'Link':
          if (footnote(node)) return false
          link(node)
          return true
        case 'LinkReference':
          return doc.sliceString(node.from, node.from + 2) !== '[^'
        case 'Autolink':
          if (!inMath(node.from) && !revealed(node.from, node.to))
            for (const { from, to } of node.getChildren('LinkMark'))
              hide(from, to)
          return true
        case 'URL':
          if (node.parent?.name !== 'Link' && !inMath(node.from))
            mark(
              linkMark(state.sliceDoc(node.from, node.to)),
              node.from,
              node.to,
            )
          return false
        case 'ListMark':
          listMark(node)
          return false
        case 'Blockquote':
          styleLines(node, QUOTE_LINE)
          return true
        case 'QuoteMark': {
          const line = doc.lineAt(node.from)
          if (!revealed(line.from, line.to)) hide(node.from, pastSpace(node.to))
          return false
        }
        case 'CodeBlock':
          styleLines(node, CODE_LINE)
          return false
        case 'FencedCode':
          fencedCode(node)
          return false
        case 'HorizontalRule':
          if (!revealed(node.from, node.to))
            found.push(rule.range(node.from, node.to))
          return false
        case 'Image': {
          const definition = node.getChild('URL') ? '' : definitionFor(node)
          const line = doc.lineAt(node.from)
          if (definition === null || inMath(node.from) || line.to < node.to)
            return false
          const rest = line.text.slice(node.to - line.from)
          const to = node.to + (ATTRIBUTES_RE.exec(rest)?.[0].length ?? 0)
          if (!revealed(node.from, to)) draw(node.from, to, definition)
          return false
        }
        case 'Frontmatter':
          frontmatter(node)
          return false
        case 'Table':
          return tables.some(
            ({ from, to }) => from <= node.to && node.from <= to,
          )
        case 'HTMLBlock':
          return false
        default:
          return true
      }
    },
  })

  return {
    decorations: Decoration.set(found, true),
    unbroken: keepPunctuation(doc, hiddenRanges, codes),
    filled,
    checked,
  }
}

function anyRevealFlipped(
  checked: readonly CheckedReveal[],
  state: EditorView['state'],
): boolean {
  return checked.some(
    ({ from, to, open }) => isRevealed(state, from, to) !== open,
  )
}

export function inlineDecorations(
  blocksField: BlockField,
  draw: DrawSource,
  formatDate?: FormatDate,
) {
  const build = (view: EditorView, tree: Tree) =>
    decorate(view, tree, view.state.field(blocksField), draw, formatDate)

  const plugin = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      unbroken: DecorationSet
      filled: readonly Span[]
      picked: DecorationSet
      checked: CheckedReveal[]

      constructor(view: EditorView) {
        const { state, viewport } = view
        const built = build(
          view,
          ensureSyntaxTree(state, viewport.to, FIRST_PARSE_MS) ??
            syntaxTree(state),
        )
        this.decorations = built.decorations
        this.unbroken = built.unbroken
        this.filled = built.filled
        this.picked = pickedIn(this.filled, state)
        this.checked = built.checked
      }

      update({
        changes,
        docChanged,
        selectionSet,
        viewportChanged,
        startState,
        state,
        view,
      }: ViewUpdate) {
        const mustRebuild =
          docChanged ||
          viewportChanged ||
          startState.readOnly !== state.readOnly ||
          startState.field(drawingRound) !== state.field(drawingRound) ||
          startState.facet(wikilinkClass) !== state.facet(wikilinkClass) ||
          startState.facet(gridTables) !== state.facet(gridTables) ||
          startState.field(blocksField).blocks !==
            state.field(blocksField).blocks ||
          syntaxTree(startState) !== syntaxTree(state)

        if (!mustRebuild) {
          const isSame =
            !revealChanged(startState, state) ||
            !anyRevealFlipped(this.checked, state)
          if (isSame) {
            if (selectionSet) this.picked = pickedIn(this.filled, state)
            return
          }
        }

        const tree =
          ensureSyntaxTree(state, view.viewport.to, TYPING_PARSE_MS) ??
          (docChanged ? null : syntaxTree(state))
        if (tree) {
          const built = build(view, tree)
          this.decorations = built.decorations
          this.unbroken = built.unbroken
          this.filled = built.filled
          this.checked = built.checked
        } else {
          this.decorations = this.decorations.map(changes)
          this.unbroken = this.unbroken.map(changes)
          this.filled = this.filled.map(({ from, to }) => ({
            from: changes.mapPos(from),
            to: changes.mapPos(to),
          }))
          this.checked = this.checked.map(({ from, to, open }) => ({
            from: changes.mapPos(from),
            to: changes.mapPos(to),
            open,
          }))
        }
        this.picked = pickedIn(this.filled, state)
      }
    },
    {
      decorations: (plugin) => plugin.decorations,
      provide: (plugin) =>
        EditorView.outerDecorations.of(
          (view) => view.plugin(plugin)?.unbroken ?? Decoration.none,
        ),
    },
  )

  return [
    EditorView.decorations.of(
      (view) => view.plugin(plugin)?.picked ?? Decoration.none,
    ),
    plugin,
  ]
}
