import { ensureSyntaxTree, syntaxTree } from '@codemirror/language'
import type { Range } from '@codemirror/state'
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
import { wikilinkClass } from '@memomori-app/shade/markdown/lib/codemirror/live-view/wikilink-class'
import { propertyParts } from '@memomori-app/shade/markdown/lib/codemirror/live-view/properties'
import { inlineTokens } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline-tokens'
import {
  definitionOf,
  FOOTNOTE_ATTR,
  type References,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import {
  isRevealed,
  revealChanged,
  revealedSpans,
  type Span,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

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

const STYLED_NODES: Record<string, string> = {
  StrongEmphasis: 'cm-live-strong',
  Emphasis: 'cm-live-em',
  Strikethrough: 'cm-live-strike',
  Subscript: 'cm-live-sub',
  Superscript: 'cm-live-sup',
  InlineCode: 'cm-live-inline-code',
}

const hidden = Decoration.replace({})

class TextWidget extends WidgetType {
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
      if (!touched) view.focus()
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

function propertyMark(className: string, path: string, value?: string) {
  return Decoration.mark({
    class: className,
    attributes: {
      [PROPERTY_ATTR]: path,
      ...(value !== undefined && { [PROPERTY_VALUE_ATTR]: value }),
    },
  })
}

const MARKED_RE = /(==|\+\+)(?=\S)(.+?)(?<=\S)\1/g

function decorate(
  view: EditorView,
  tree: Tree,
  {
    blocks: allBlocks,
    references,
  }: { blocks: readonly Block[]; references: References },
  drawSource: DrawSource,
  formatDate: FormatDate | undefined,
): DecorationSet {
  const { state } = view
  const { doc } = state
  const { viewport } = view
  const found: Range<Decoration>[] = []
  const blocks = allBlocks.filter(
    ({ from, to, kind }) =>
      from <= viewport.to &&
      to >= viewport.from &&
      (kind !== 'callout' || !isRevealed(state, from, to)),
  )
  const math: Span[] = [...blocks]

  const inMath = (pos: number) =>
    math.some(({ from, to }) => from <= pos && pos < to)
  const hide = (from: number, to: number) => {
    if (from < to && doc.lineAt(from).to >= to)
      found.push(hidden.range(from, to))
  }
  const mark = (decoration: Decoration, from: number, to: number) => {
    if (from < to) found.push(decoration.range(from, to))
  }
  const replace = (widget: WidgetType, from: number, to: number) => {
    found.push(Decoration.replace({ widget }).range(from, to))
  }
  const round = state.field(drawingRound)
  const classOf = state.facet(wikilinkClass)
  const draw = (from: number, to: number, definition = '') => {
    const source = state.sliceDoc(from, to) + definition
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
  const styleLines = (span: Span, className: string) => {
    const decoration = Decoration.line({ class: className })
    for (const line of linesOf(span)) {
      const drawn = blocks.some(
        ({ from, to }) =>
          from <= line.from && line.to <= to && !isRevealed(state, from, to),
      )
      if (!drawn) found.push(decoration.range(line.from))
    }
  }
  const pastSpace = (pos: number) =>
    /[ \t]/.test(doc.sliceString(pos, pos + 1)) ? pos + 1 : pos

  for (const line of linesOf({ from: 0, to: doc.length })) {
    if (inMath(line.from)) continue
    const inCode = (at: number) => isOpaque(tree, line.from + at)
    for (const token of inlineTokens(line.text, inCode)) {
      const from = line.from + token.from
      const to = line.from + token.to
      const revealed = isRevealed(state, from, to)
      if (token.kind === 'tag') {
        mark(linkMark(revealed ? null : token.text, TAG_CLASS), from, to)
        continue
      }
      if (token.kind === 'math') math.push({ from, to })
      if (revealed) continue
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

    for (const { match, from, to } of matchesOf(MARKED_RE)) {
      const className = match[1] === '==' ? 'cm-live-mark' : 'cm-live-ins'
      mark(Decoration.mark({ class: className }), from, to)
      if (isRevealed(state, from, to)) continue
      hide(from, from + 2)
      hide(to - 2, to)
    }

    for (const { match, from, to } of matchesOf(EMBED_INLINE_RE))
      if (!isEscaped(line.text, match.index) && !isRevealed(state, from, to))
        draw(from, to)

    for (const { match, from, to } of matchesOf(WIKILINK_RE)) {
      if (isEscaped(line.text, match.index)) continue
      const label = refLabel(match[1]!)
      const extra = classOf(match[1]!)
      const className = extra ? `${LINK_CLASS} ${extra}` : LINK_CLASS
      if (isRevealed(state, from, to)) {
        mark(linkMark(null, className), from, to)
      } else if (label && match[1]!.endsWith(label)) {
        const start = to - 2 - label.length
        hide(from, start)
        mark(linkMark(match[0], className), start, to - 2)
        hide(to - 2, to)
      } else {
        replace(new TextWidget(label, className, match[0]), from, to)
      }
    }
  }

  function heading(node: SyntaxNode, level: string) {
    styleLines(node, `cm-live-heading cm-live-h${level}`)
    const last = doc.lineAt(node.to)
    if (isRevealed(state, doc.lineAt(node.from).from, last.to)) return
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
    mark(
      Decoration.mark({ class: STYLED_NODES[node.name]! }),
      node.from,
      node.to,
    )
    if (isRevealed(state, node.from, node.to)) return
    const { firstChild, lastChild } = node
    if (!firstChild || !lastChild || firstChild.from === lastChild.from) return
    hide(firstChild.from, firstChild.to)
    hide(lastChild.from, lastChild.to)
  }

  function referenceLabel(node: SyntaxNode) {
    const [open, close] = node.getChildren('LinkMark')
    const label = node.getChild('LinkLabel')
    const named = label && state.sliceDoc(label.from + 1, label.to - 1)
    return named || (open && close ? state.sliceDoc(open.to, close.from) : '')
  }

  function definitionFor(node: SyntaxNode) {
    if (doc.sliceString(node.from - 1, node.from) === '[') return null
    const definition = definitionOf(referenceLabel(node), references)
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
      !isRevealed(state, node.from, node.to)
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
    if (isRevealed(state, node.from, node.to)) {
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
      if (isRevealed(state, node.from, task.to)) return
      hide(node.from, task.from)
      const checked = /x/i.test(state.sliceDoc(task.from, task.to))
      replace(
        new CheckboxWidget(checked, state.readOnly, 'Done', TASK_STATES),
        task.from,
        task.to,
      )
      return
    }
    if (item?.parent?.name !== 'BulletList') {
      mark(counter, node.from, node.to)
      return
    }
    if (isRevealed(state, node.from, node.to)) return
    found.push(bullet.range(node.from, node.to))
  }

  function frontmatter(node: SyntaxNode) {
    styleLines(
      { from: node.from, to: doc.lineAt(node.to - 1).to },
      'cm-live-frontmatter',
    )
    if (node.from !== 0) return
    for (const part of propertyParts(
      state.sliceDoc(node.from, node.to),
      revealedSpans(state),
    )) {
      const { from, to } = part
      if (to < viewport.from || from > viewport.to) continue
      const line = doc.lineAt(from)
      if (part.kind === 'key' || part.kind === 'dash')
        found.push(
          Decoration.line({
            class: `cm-live-property-${part.kind}-line`,
          }).range(line.from),
        )
      if (isRevealed(state, line.from, line.to)) continue
      switch (part.kind) {
        case 'fence':
          found.push(rule.range(from, to))
          break
        case 'key':
          mark(propertyMark('cm-live-property-key', part.path), from, to)
          hide(to, part.end)
          break
        case 'dash':
        case 'mark':
          hide(from, to)
          break
        case 'item':
          mark(
            propertyMark('cm-live-property-item', part.path, part.text),
            from,
            to,
          )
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
    const className = 'cm-live-property-value'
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
          new TextWidget(formatDate?.(value.source) ?? value.text, className),
          from,
          to,
        )
        break
      case 'link':
        replace(new TextWidget(value.label, LINK_CLASS, value.href), from, to)
        break
      default:
        mark(Decoration.mark({ class: className }), from, to)
    }
  }

  tree.iterate({
    from: viewport.from,
    to: viewport.to,
    enter({ node }) {
      if (blocks.some(({ from, to }) => from <= node.from && node.to <= to))
        return false
      const level = /^(?:ATX|Setext)Heading(\d)$/.exec(node.name)?.[1]
      if (level) {
        heading(node, level)
        return true
      }
      if (node.name in STYLED_NODES) {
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
          if (!inMath(node.from) && !isRevealed(state, node.from, node.to))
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
          styleLines(node, 'cm-live-quote')
          return true
        case 'QuoteMark': {
          const line = doc.lineAt(node.from)
          if (!isRevealed(state, line.from, line.to))
            hide(node.from, pastSpace(node.to))
          return false
        }
        case 'FencedCode':
          styleLines(node, 'cm-live-code')
          if (!isRevealed(state, node.from, node.to))
            for (const { from, to } of node.getChildren('CodeMark'))
              hide(from, to)
          return false
        case 'HorizontalRule':
          if (!isRevealed(state, node.from, node.to))
            found.push(rule.range(node.from, node.to))
          return false
        case 'Image': {
          const definition = node.getChild('URL') ? '' : definitionFor(node)
          if (
            definition !== null &&
            !inMath(node.from) &&
            doc.lineAt(node.from).to >= node.to &&
            !isRevealed(state, node.from, node.to)
          )
            draw(node.from, node.to, definition)
          return false
        }
        case 'Frontmatter':
          frontmatter(node)
          return false
        case 'Table':
        case 'HTMLBlock':
          return false
        default:
          return true
      }
    },
  })

  return Decoration.set(found, true)
}

export function inlineDecorations(
  blocksField: BlockField,
  draw: DrawSource,
  formatDate?: FormatDate,
) {
  const build = (view: EditorView, tree: Tree) =>
    decorate(view, tree, view.state.field(blocksField), draw, formatDate)

  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet

      constructor(view: EditorView) {
        const { state, viewport } = view
        this.decorations = build(
          view,
          ensureSyntaxTree(state, viewport.to, FIRST_PARSE_MS) ??
            syntaxTree(state),
        )
      }

      update({
        changes,
        docChanged,
        viewportChanged,
        startState,
        state,
        view,
      }: ViewUpdate) {
        if (
          docChanged ||
          viewportChanged ||
          revealChanged(startState, state) ||
          startState.readOnly !== state.readOnly ||
          startState.field(drawingRound) !== state.field(drawingRound) ||
          startState.facet(wikilinkClass) !== state.facet(wikilinkClass) ||
          startState.field(blocksField).blocks !==
            state.field(blocksField).blocks ||
          syntaxTree(startState) !== syntaxTree(state)
        ) {
          const tree =
            ensureSyntaxTree(state, view.viewport.to, TYPING_PARSE_MS) ??
            (docChanged ? null : syntaxTree(state))
          this.decorations = tree
            ? build(view, tree)
            : this.decorations.map(changes)
        }
      }
    },
    { decorations: (plugin) => plugin.decorations },
  )
}
