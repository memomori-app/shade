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
import type {
  Block,
  BlockField,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import {
  drawingRound,
  DrawnWidget,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { wikilinkClass } from '@memomori-app/shade/markdown/lib/codemirror/live-view/wikilink-class'
import { inlineTokens } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline-tokens'
import {
  isRevealed,
  revealChanged,
  type Span,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

export const LINK_CLASS = 'cm-live-link'
export const LINK_ATTR = 'data-live-link'
const TAG_CLASS = `${LINK_CLASS} cm-live-tag`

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

const lineClass = (name: string) => Decoration.line({ class: name })

class TextWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly className: string,
    readonly link?: string,
  ) {
    super()
  }

  eq(other: TextWidget) {
    return (
      other.text === this.text &&
      other.className === this.className &&
      other.link === this.link
    )
  }

  toDOM() {
    const el = document.createElement('span')
    el.className = this.className
    el.textContent = this.text
    if (this.link) el.setAttribute(LINK_ATTR, this.link)
    return el
  }

  ignoreEvent() {
    return false
  }
}

class CheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly disabled: boolean,
  ) {
    super()
  }

  eq(other: CheckboxWidget) {
    return other.checked === this.checked && other.disabled === this.disabled
  }

  toDOM(view: EditorView) {
    const el = document.createElement('input')
    el.type = 'checkbox'
    el.className = 'cm-live-checkbox'
    el.checked = this.checked
    el.disabled = this.disabled
    el.setAttribute('aria-label', 'Done')
    el.addEventListener('change', () => {
      const from = view.posAtDOM(el) + 1
      view.dispatch({
        changes: { from, to: from + 1, insert: el.checked ? 'x' : ' ' },
        userEvent: 'input',
      })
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
  let node: SyntaxNode | null = tree.resolveInner(pos, 1)
  for (; node; node = node.parent) if (OPAQUE_NODES.has(node.name)) return true
  return false
}

function linkMark(source: string | null, className = LINK_CLASS) {
  return Decoration.mark({
    class: className,
    attributes: source ? { [LINK_ATTR]: source } : {},
  })
}

const MARKED_RE = /(==|\+\+)(?=\S)(.+?)(?<=\S)\1/g

function decorate(
  view: EditorView,
  tree: Tree,
  allBlocks: readonly Block[],
  drawSource: DrawSource,
): DecorationSet {
  const { state } = view
  const { doc } = state
  const { viewport } = view
  const found: Range<Decoration>[] = []
  const blocks = allBlocks.filter(
    ({ from, to, kind }) => kind !== 'callout' || !isRevealed(state, from, to),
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
  const round = state.field(drawingRound)
  const classOf = state.facet(wikilinkClass)
  const draw = (from: number, to: number) => {
    const source = state.sliceDoc(from, to)
    const widget = new DrawnWidget(source, 'inline', round, drawSource)
    found.push(Decoration.replace({ widget }).range(from, to))
  }
  const linesOf = function* ({ from, to }: Span) {
    const last = Math.min(to, viewport.to)
    for (let pos = Math.max(from, viewport.from); pos <= last; ) {
      const line = doc.lineAt(pos)
      yield line
      pos = line.to + 1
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
        const widget = new TextWidget(token.text, 'cm-live-emoji')
        found.push(Decoration.replace({ widget }).range(from, to))
      }
    }

    for (const match of line.text.matchAll(MARKED_RE)) {
      const from = line.from + match.index
      const to = from + match[0].length
      if (inMath(from) || inCode(match.index)) continue
      const className = match[1] === '==' ? 'cm-live-mark' : 'cm-live-ins'
      mark(Decoration.mark({ class: className }), from, to)
      if (isRevealed(state, from, to)) continue
      hide(from, from + 2)
      hide(to - 2, to)
    }

    for (const match of line.text.matchAll(EMBED_INLINE_RE)) {
      const from = line.from + match.index
      const to = from + match[0].length
      if (
        !isEscaped(line.text, match.index) &&
        !inMath(from) &&
        !isOpaque(tree, from) &&
        !isRevealed(state, from, to)
      )
        draw(from, to)
    }

    for (const match of line.text.matchAll(WIKILINK_RE)) {
      const from = line.from + match.index
      const to = from + match[0].length
      if (
        isEscaped(line.text, match.index) ||
        inMath(from) ||
        isOpaque(tree, from)
      )
        continue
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
        const widget = new TextWidget(label, className, match[0])
        found.push(Decoration.replace({ widget }).range(from, to))
      }
    }
  }

  function heading(node: SyntaxNode, level: string) {
    const name = `cm-live-heading cm-live-h${level}`
    for (const line of linesOf(node))
      found.push(lineClass(name).range(line.from))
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

  function link(node: SyntaxNode) {
    const url = node.getChild('URL')
    const [open, close] = node.getChildren('LinkMark')
    if (!url || !open || !close || inMath(node.from)) return
    if (isRevealed(state, node.from, node.to)) {
      mark(linkMark(null), node.from, node.to)
      return
    }
    hide(open.from, open.to)
    mark(linkMark(state.sliceDoc(node.from, node.to)), open.to, close.from)
    hide(close.from, node.to)
  }

  function listMark(node: SyntaxNode) {
    const item = node.parent
    const task = item?.getChild('Task')?.getChild('TaskMarker')
    if (task) {
      if (isRevealed(state, node.from, task.to)) return
      hide(node.from, task.from)
      const checked = /x/i.test(state.sliceDoc(task.from, task.to))
      const widget = new CheckboxWidget(checked, state.readOnly)
      found.push(Decoration.replace({ widget }).range(task.from, task.to))
      return
    }
    if (item?.parent?.name !== 'BulletList') {
      mark(counter, node.from, node.to)
      return
    }
    if (isRevealed(state, node.from, node.to)) return
    found.push(bullet.range(node.from, node.to))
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
          link(node)
          return true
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
          for (const line of linesOf(node))
            found.push(lineClass('cm-live-quote').range(line.from))
          return true
        case 'QuoteMark': {
          const line = doc.lineAt(node.from)
          if (!isRevealed(state, line.from, line.to))
            hide(node.from, pastSpace(node.to))
          return false
        }
        case 'FencedCode':
          for (const line of linesOf(node))
            found.push(lineClass('cm-live-code').range(line.from))
          if (!isRevealed(state, node.from, node.to))
            for (const { from, to } of node.getChildren('CodeMark'))
              hide(from, to)
          return false
        case 'HorizontalRule':
          if (!isRevealed(state, node.from, node.to))
            found.push(rule.range(node.from, node.to))
          return false
        case 'Table':
          for (const line of linesOf(node))
            found.push(lineClass('cm-live-source').range(line.from))
          return false
        case 'Image':
          if (
            node.getChild('URL') &&
            !inMath(node.from) &&
            doc.lineAt(node.from).to >= node.to &&
            !isRevealed(state, node.from, node.to)
          )
            draw(node.from, node.to)
          return false
        case 'Frontmatter':
          for (const line of linesOf(node))
            found.push(lineClass('cm-live-frontmatter').range(line.from))
          return false
        case 'HTMLBlock':
          return false
        default:
          return true
      }
    },
  })

  return Decoration.set(found, true)
}

export function inlineDecorations(blocksField: BlockField, draw: DrawSource) {
  const build = (view: EditorView, tree: Tree) =>
    decorate(view, tree, view.state.field(blocksField).blocks, draw)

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
