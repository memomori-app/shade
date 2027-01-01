import { Facet, type EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { insertInline } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import {
  linkAt,
  urlOf,
} from '@memomori-app/shade/markdown/lib/codemirror/links'
import { cellBlock } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export const LINK_FORM_ATTR = 'data-link-form'

const URL_RE = /^https?:\/\/\S+$/

type Ask = (view: EditorView) => void

export const linkAsker = Facet.define<Ask, Ask | undefined>({
  combine: ([ask]) => ask,
})

export function askForLink(view: EditorView) {
  const ask = view.state.facet(linkAsker)
  if (ask && !cellBlock(view.state)) return ask(view)
  const url = linkAt(view.state)?.url
  if (!url) return insertInline(view, '[', '](url)')
  view.dispatch({ selection: { anchor: url.from, head: url.to } })
  view.focus()
}

function isBalanced(text: string, open: string, close: string) {
  let depth = 0
  for (const char of text.replace(/\\./gs, '')) {
    if (char === open) depth++
    if (char === close && --depth < 0) return false
  }
  return depth === 0
}

const destination = (url: string) =>
  /[\s<>]/.test(url) || !isBalanced(url, '(', ')')
    ? `<${url.replace(/[<>]/g, encodeURIComponent)}>`
    : url

const label = (text: string) =>
  isBalanced(text, '[', ']') ? text : text.replace(/(?<!\\)[[\]]/g, '\\$&')

export function urlToAsk(state: EditorState) {
  const link = linkAt(state)
  if (link?.url) return urlOf(state, link)
  const { from, to } = state.selection.main
  const selected = state.sliceDoc(from, to)
  return URL_RE.test(selected) ? selected : ''
}

export function insertLink(view: EditorView, url: string) {
  const address = destination(url.trim())
  const link = linkAt(view.state)
  if (link?.url) {
    view.dispatch({
      changes: { ...link.url, insert: address },
      userEvent: 'input',
    })
    view.focus()
    return
  }
  const { from, to } = view.state.selection.main
  const text = label(view.state.sliceDoc(from, to) || url.trim())
  const insert = `[${text}](${address})`
  const caret = address ? insert.length : text ? insert.length - 1 : 1
  view.dispatch({
    changes: { from, to, insert },
    selection: { anchor: from + caret },
    scrollIntoView: true,
    userEvent: 'input',
  })
  view.focus()
}
