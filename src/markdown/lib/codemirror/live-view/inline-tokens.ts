import { createSyntax } from '@memomori-app/charon/parser'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

export type InlineToken = Span & {
  kind: 'math' | 'tag' | 'emoji'
  text: string
}

const syntax = createSyntax()

const MAY_HOLD_TOKEN_RE = /\$|\\\(|#[\p{L}\p{N}_-]|:[\w+-]+:/u

type SyntaxToken = ReturnType<typeof syntax.parseInline>[number]

function tokenOf(
  { type, markup, content }: SyntaxToken,
  text: string,
): { kind: InlineToken['kind']; source: string } | null {
  if (type.startsWith('math_inline')) {
    const close = markup === '\\(' ? '\\)' : markup
    return { kind: 'math', source: markup + content + close }
  }
  if (type === 'tag') return { kind: 'tag', source: content }
  const source = `:${markup}:`
  if (type === 'emoji' && text.includes(source))
    return { kind: 'emoji', source }
  return null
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
  for (const token of syntax.parseInline(text, {})[0]?.children ?? []) {
    const match = tokenOf(token, text)
    if (!match) continue
    let from = text.indexOf(match.source, cursor)
    while (from >= 0 && (inCode(from) || !standsAlone(match.kind, text, from)))
      from = text.indexOf(match.source, from + 1)
    if (from < 0) continue
    cursor = from + match.source.length
    found.push({ from, to: cursor, kind: match.kind, text: token.content })
  }
  return found
}
