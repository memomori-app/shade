import type {
  CompletionContext,
  CompletionResult,
} from '@codemirror/autocomplete'
import { syntaxTree } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import emojis from 'markdown-it-emoji/lib/data/full.mjs'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import {
  noteCompletion,
  type CompletionRow,
} from '@memomori-app/shade/markdown/lib/codemirror/note-completion'

const TYPED_RE = /(?<=^|[\s([{"'*_~|]):([\w+-]{2,})$/

const names = Object.keys(emojis).sort(
  (a, b) => a.length - b.length || a.localeCompare(b),
)

function namesFor(query: string) {
  const starting = names.filter((name) => name.startsWith(query))
  const inside = names.filter((name) => name.includes(`_${query}`))
  const nameOf = new Map<string, string>()
  for (const name of [...starting, ...inside])
    if (!nameOf.has(emojis[name]!)) nameOf.set(emojis[name]!, name)
  return nameOf
}

function complete({ state, pos }: CompletionContext): CompletionResult | null {
  const line = state.doc.lineAt(pos)
  const typed = TYPED_RE.exec(line.text.slice(0, pos - line.from))?.[1]
  if (typed === undefined || isOpaque(syntaxTree(state), pos - typed.length))
    return null
  const query = typed.toLowerCase()
  const options = [...namesFor(query)].map(
    ([emoji, name]): CompletionRow => ({
      label: name,
      displayLabel: `${emoji} ${name}`,
      match: query,
      apply: emoji,
    }),
  )
  if (options.length === 0) return null
  return {
    from: pos - typed.length - 1,
    to: state.sliceDoc(pos, pos + 1) === ':' ? pos + 1 : pos,
    options,
    filter: false,
  }
}

export const emojiCompletion = (): Extension => noteCompletion.of(complete)
