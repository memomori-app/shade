import { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { isEscaped } from '@memomori-app/charon/source-scan'
import { WIKILINK_RE } from '@memomori-app/charon/syntax'
import { refLabel } from '@memomori-app/charon/wiki-target'
import { enclosingNodes } from '@memomori-app/shade/markdown/lib/codemirror/inside-nodes'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { plainReferences } from '@memomori-app/shade/markdown/lib/codemirror/live-view/wikilink-class'
import { unescapePipes } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export type WrittenLink = Span & { text: string; url: Span | null }

function markdownLink(state: EditorState, { from, to }: Span) {
  const tree = syntaxTree(state)
  for (const side of [1, -1] as const)
    for (const node of enclosingNodes(tree, from, side)) {
      if (node.name !== 'Link' || node.to < to) continue
      const [open, close, start] = node.getChildren('LinkMark')
      if (!open || !close || !start) continue
      if (state.sliceDoc(start.from, start.to) !== '(') continue
      const { from: urlFrom, to: urlTo } = node.getChild('URL') ?? {
        from: start.to,
        to: start.to,
      }
      return {
        from: node.from,
        to: node.to,
        text: state.sliceDoc(open.to, close.from),
        url: { from: urlFrom, to: urlTo },
      }
    }
  return null
}

function wikiLink(state: EditorState, { from, to }: Span) {
  if (state.facet(plainReferences)) return null
  const line = state.doc.lineAt(from)
  for (const match of line.text.matchAll(WIKILINK_RE)) {
    const start = line.from + match.index
    const end = start + match[0].length
    if (start > from || end < to || isEscaped(line.text, match.index)) continue
    if (isOpaque(syntaxTree(state), start)) continue
    const text = refLabel(unescapePipes(match[1]!))
    return { from: start, to: end, text, url: null }
  }
  return null
}

export function linkAt(state: EditorState): WrittenLink | null {
  const { main, ranges } = state.selection
  if (ranges.length > 1) return null
  return wikiLink(state, main) ?? markdownLink(state, main)
}

export const urlOf = (state: EditorState, { url }: WrittenLink) =>
  url ? state.sliceDoc(url.from, url.to).replace(/^<(.*)>$/s, '$1') : ''

export function removeLink(view: EditorView) {
  const link = linkAt(view.state)
  if (!link) return
  view.dispatch({
    changes: { from: link.from, to: link.to, insert: link.text },
    selection: { anchor: link.from + link.text.length },
    userEvent: 'delete',
  })
  view.focus()
}
