import { Facet } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'

type Ask = (view: EditorView) => void

export const emojiAsker = Facet.define<Ask, Ask | undefined>({
  combine: ([ask]) => ask,
})

export const askForEmoji = (view: EditorView) =>
  view.state.facet(emojiAsker)?.(view)
