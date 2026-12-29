import { boundedCache } from '@memomori-app/shade/core/utils/bounded-cache'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { sharedSyntax } from '@memomori-app/shade/markdown/lib/codemirror/live-view/syntax'

export type InlineToken = Span & {
  kind: 'math' | 'tag' | 'emoji'
  text: string
}

const MAY_HOLD_TOKEN_RE = /\$|\\\(|#[\p{L}\p{N}_-]|:[\w+-]+:/u

const MAX_PARSED_LINES = 1000

type SyntaxToken = ReturnType<
  ReturnType<typeof sharedSyntax>['parseInline']
>[number]
type LineToken = Pick<InlineToken, 'kind' | 'text'> & { source: string }

const parsedLines = boundedCache<LineToken[]>(MAX_PARSED_LINES)

function tokenOf(
  { type, markup, content }: SyntaxToken,
  line: string,
): LineToken | null {
  if (type.startsWith('math_inline')) {
    const close = markup === '\\(' ? '\\)' : markup
    return { kind: 'math', source: markup + content + close, text: content }
  }
  if (type === 'tag') return { kind: 'tag', source: content, text: content }
  const source = `:${markup}:`
  if (type === 'emoji' && line.includes(source))
    return { kind: 'emoji', source, text: content }
  return null
}

function lineTokens(line: string): LineToken[] {
  const parsed = parsedLines.get(line)
  if (parsed) return parsed
  const [inline] = sharedSyntax().parseInline(line, {})
  const tokens = (inline?.children ?? []).flatMap(
    (token) => tokenOf(token, line) ?? [],
  )
  parsedLines.set(line, tokens)
  return tokens
}

function standsAlone(kind: InlineToken['kind'], text: string, at: number) {
  return kind !== 'tag' || at === 0 || /\s/.test(text[at - 1]!)
}

export function inlineTokens(
  text: string,
  inCode: (column: number) => boolean,
): InlineToken[] {
  if (!MAY_HOLD_TOKEN_RE.test(text)) return []
  const found: InlineToken[] = []
  let cursor = 0
  for (const match of lineTokens(text)) {
    let from = text.indexOf(match.source, cursor)
    while (from >= 0 && (inCode(from) || !standsAlone(match.kind, text, from)))
      from = text.indexOf(match.source, from + 1)
    if (from < 0) continue
    cursor = from + match.source.length
    found.push({ from, to: cursor, kind: match.kind, text: match.text })
  }
  return found
}
