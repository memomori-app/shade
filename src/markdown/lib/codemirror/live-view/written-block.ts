import { ensureSyntaxTree, syntaxTree } from '@codemirror/language'
import { Facet, type EditorState, type Line } from '@codemirror/state'
import { enclosingNodes } from '@memomori-app/shade/markdown/lib/codemirror/inside-nodes'
import { leadingSpace } from '@memomori-app/shade/markdown/lib/codemirror/leading-space'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

const PARSE_MS = 50
const CALLOUT_RE = /^[ \t]*>[ \t]*\[![\w-]+\][+-]?[ \t]*/
const MATH_FENCE_RE = /^(?:\$\$|\\\])$/
const KINDS = {
  FencedCode: 'code',
  CodeBlock: 'indented',
  Frontmatter: 'frontmatter',
  HTMLBlock: 'html',
  Blockquote: 'quote',
} as const

export const writtenMath = Facet.define<readonly Span[], readonly Span[]>({
  combine: ([spans = []]) => spans,
})

export type WrittenBlock = Span & {
  kind: (typeof KINDS)[keyof typeof KINDS] | 'math'
  prefix: string
  content: Span | null
  isFenced: boolean
}

type Node = ReturnType<ReturnType<typeof syntaxTree>['resolveInner']>

export const continued = (before: string) => before.replace(/[^>\s]/g, ' ')

export function quotePrefix(line: string, quotes: number): number {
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

export function prefixLength(text: string, prefix: string): number {
  const quotes = prefix.split('>').length - 1
  const { length } = prefix.slice(prefix.lastIndexOf('>') + 1)
  const at = quotePrefix(text, quotes)
  const indent = leadingSpace(text.slice(at)).length
  return at + Math.min(indent, quotes ? Math.max(0, length - 1) : length)
}

export const textStart = ({ from, text }: Line, { prefix }: WrittenBlock) =>
  from + prefixLength(text, prefix)

function linesBetween(
  { doc }: EditorState,
  prefix: string,
  opening: Line,
  closing: Line | null,
  end: number,
): Span | null {
  const last = closing ? closing.number - 1 : doc.lineAt(end).number
  if (last <= opening.number) return null
  const first = doc.line(opening.number + 1)
  return {
    from: first.from + prefixLength(first.text, prefix),
    to: doc.line(last).to,
  }
}

function fenced(
  state: EditorState,
  kind: WrittenBlock['kind'],
  { from, to }: Span,
  isClosed: boolean,
): WrittenBlock {
  const opening = state.doc.lineAt(from)
  const prefix = continued(opening.text.slice(0, from - opening.from))
  const closing = isClosed ? state.doc.lineAt(to) : null
  return {
    kind,
    from,
    to,
    prefix,
    content: linesBetween(state, prefix, opening, closing, to),
    isFenced: isClosed,
  }
}

export function calloutTitle({ text }: Line, { prefix }: { prefix: string }) {
  const outer = prefix.replace(/>\s*$/, '').length
  const title = CALLOUT_RE.exec(text.slice(outer))
  return title ? outer + title[0].length : undefined
}

function quoted(
  state: EditorState,
  { from, to }: Span,
  pos: number,
): WrittenBlock {
  const first = state.doc.lineAt(from)
  const prefix = `${continued(first.text.slice(0, from - first.from))}> `
  const title = calloutTitle(first, { prefix })
  const inTitle = pos <= first.to
  const body =
    title !== undefined && !inTitle
      ? linesBetween(state, prefix, first, null, to)
      : {
          from: first.from + (title ?? prefixLength(first.text, prefix)),
          to: title === undefined ? to : first.to,
        }
  return { kind: 'quote', from, to, prefix, content: body, isFenced: false }
}

function read(state: EditorState, node: Node, pos: number) {
  const { doc } = state
  const kind = KINDS[node.name as keyof typeof KINDS]
  const { from } = node
  const to =
    node.to > from && doc.lineAt(node.to).from === node.to
      ? node.to - 1
      : node.to
  if (kind === 'quote') return quoted(state, { from, to }, pos)
  if (kind === 'code') {
    const marks = node.getChildren('CodeMark')
    return fenced(state, kind, { from, to }, marks.length > 1)
  }
  if (kind === 'frontmatter') return fenced(state, kind, { from, to }, true)
  return {
    kind,
    from,
    to,
    prefix: '',
    content: { from, to },
    isFenced: false,
  } satisfies WrittenBlock
}

function mathAt(state: EditorState, pos: number): WrittenBlock[] {
  const at = state
    .facet(writtenMath)
    .find(({ from, to }) => from <= pos && pos <= to)
  if (!at) return []
  const line = state.doc.lineAt(at.from)
  const written = line.text.slice(at.from - line.from)
  const mark = /^(?:[ \t]*>)*[ \t]*/.exec(written)![0].length
  const from = at.from + mark
  if (line.to < at.to) {
    const { text } = state.doc.lineAt(at.to)
    const isClosed = MATH_FENCE_RE.test(text.replace(/^[\s>]+/, '').trim())
    return [fenced(state, 'math', { from, to: at.to }, isClosed)]
  }
  return [
    {
      kind: 'math',
      from,
      to: at.to,
      prefix: '',
      content: { from: from + 2, to: Math.max(from + 2, at.to - 2) },
      isFenced: false,
    },
  ]
}

export function writtenBlocks(state: EditorState, pos: number): WrittenBlock[] {
  const tree = ensureSyntaxTree(state, pos, PARSE_MS) ?? syntaxTree(state)
  const nodes = new Map<string, Node>()
  for (const side of [-1, 1] as const)
    for (const node of enclosingNodes(tree, pos, side))
      if (node.name in KINDS) nodes.set(`${node.name}${node.from}`, node)
  return [
    ...mathAt(state, pos),
    ...[...nodes.values()].map((node) => read(state, node, pos)),
  ]
    .filter(({ from, to }) => state.doc.lineAt(from).from <= pos && pos <= to)
    .toSorted((a, b) => a.to - a.from - (b.to - b.from))
}

const LITERAL = new Set<WrittenBlock['kind']>(['code', 'indented', 'math'])

export const literalAt = (state: EditorState, pos: number) =>
  writtenBlocks(state, pos).find(({ kind }) => LITERAL.has(kind))

export function isLiteral(state: EditorState): boolean {
  const { from, to } = state.selection.main
  const block = literalAt(state, from)
  return block !== undefined && to <= block.to
}
