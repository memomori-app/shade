import type { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import { isEscaped } from '@memomori-app/charon/source-scan'
import { EMBED_INLINE_RE, WIKILINK_RE } from '@memomori-app/charon/syntax'
import { refLabel } from '@memomori-app/charon/wiki-target'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { unescapePipes } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export type TextCounts = { words: number; sentences: number }

type Tree = ReturnType<typeof syntaxTree>
type Range = { from: number; to: number }
type Edit = Range & { insert: string }

const UNSPACED = String.raw`(?=[\p{L}\p{M}])[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Thai}\p{scx=Lao}\p{scx=Khmer}\p{scx=Myanmar}]`
const LETTER = String.raw`(?!${UNSPACED})[\p{L}\p{M}\p{N}]`
const WORD = new RegExp(
  String.raw`(?<unspaced>(?:${UNSPACED})+)|(?:${LETTER})+(?:(?:['’-]|[.,](?=\p{N}))(?:${LETTER})+)*`,
  'gu',
)
const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u

const loadSegmenters = () => ({
  words: new Intl.Segmenter(undefined, { granularity: 'word' }),
  sentences: new Intl.Segmenter(undefined, { granularity: 'sentence' }),
})
let segmenters: ReturnType<typeof loadSegmenters> | undefined

export function countText(text: string): TextCounts {
  segmenters ??= loadSegmenters()
  let words = 0
  for (const { 0: run, groups } of text.matchAll(WORD)) {
    if (!groups?.unspaced) words++
    else
      for (const { isWordLike } of segmenters.words.segment(run))
        if (isWordLike) words++
  }
  let sentences = 0
  for (const { segment } of segmenters.sentences.segment(text))
    if (LETTER_OR_NUMBER.test(segment)) sentences++
  return { words, sentences }
}

const INSERTS = new Map([
  ...[
    'CodeMark',
    'Comment',
    'EmphasisMark',
    'HTMLTag',
    'HeaderMark',
    'Image',
    'LinkMark',
    'LinkTitle',
    'ListMark',
    'QuoteMark',
    'StrikethroughMark',
    'TaskMarker',
    'URL',
  ].map((name) => [name, ''] as const),
  ...[
    'CodeBlock',
    'CommentBlock',
    'FencedCode',
    'Frontmatter',
    'HTMLBlock',
    'LinkReference',
  ].map((name) => [name, '\n'] as const),
  ['TableDelimiter', ' '] as const,
])

const CALLOUT = /\[![\w-]+\][+-]?/g
const CONTAINER = /^:{3,}.*$/gm

function lineBreaks(text: string, { from, to }: Range): Edit[] {
  return [...text.slice(from, to).matchAll(/\n/g)].map(({ index }) => ({
    from: from + index,
    to: from + index + 1,
    insert: ' ',
  }))
}

function editsIn(text: string, tree: Tree): Edit[] {
  const edits: Edit[] = []
  const replace = (
    pattern: RegExp,
    insert: (match: RegExpExecArray) => string,
  ) => {
    for (const match of text.matchAll(pattern)) {
      const from = match.index
      if (isEscaped(text, from) || isOpaque(tree, from)) continue
      edits.push({ from, to: from + match[0].length, insert: insert(match) })
    }
  }
  replace(EMBED_INLINE_RE, () => '')
  replace(WIKILINK_RE, (match) => refLabel(unescapePipes(match[1]!)))
  replace(CALLOUT, () => '')
  replace(CONTAINER, () => '')

  tree.iterate({
    enter({ name, from, to }) {
      const insert = INSERTS.get(name)
      if (insert !== undefined) {
        edits.push({ from, to, insert })
        return false
      }
      if (name === 'Paragraph') edits.push(...lineBreaks(text, { from, to }))
      return true
    },
  })
  return edits.sort((a, b) => a.from - b.from || b.to - a.to)
}

function readText(text: string, edits: Edit[], { from, to }: Range): string {
  let read = ''
  let at = from
  for (const edit of edits) {
    if (edit.from >= to) break
    if (edit.from >= at) {
      read += text.slice(at, edit.from) + edit.insert
      at = edit.to
    } else at = Math.max(at, edit.to)
  }
  return read + text.slice(at, to)
}

export function countMarkdown(
  { doc }: EditorState,
  tree: Tree,
  ranges: readonly Range[] = [{ from: 0, to: doc.length }],
): TextCounts {
  const text = doc.toString()
  const edits = editsIn(text, tree)
  return countText(
    ranges.map((range) => readText(text, edits, range)).join('\n'),
  )
}
