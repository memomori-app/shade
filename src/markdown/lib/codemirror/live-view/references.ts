import type { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import { EditorView, ViewPlugin } from '@codemirror/view'
import { BLOCK_CLASS } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'

type SyntaxNode = ReturnType<ReturnType<typeof syntaxTree>['resolveInner']>

export type References = {
  links: ReadonlyMap<string, string>
  footnotes: ReadonlyMap<string, number>
}

export const NO_REFERENCES: References = {
  links: new Map(),
  footnotes: new Map(),
}

export type ParseEnv = {
  references?: Record<string, { href: string }>
  footnotes?: { refs?: Record<string, number> }
}

const LABEL_RE = /\[([^[\]\n]+)\]/g
const CODE_OR_FOOTNOTE_RE = /(`+)[\s\S]*?\1|\[\^([^\]\s]+)\](?!:)/g

export const FOOTNOTE_ATTR = 'data-live-footnote'

export const normalizeLabel = (label: string) =>
  label.trim().replace(/\s+/g, ' ').toLowerCase().toUpperCase()

export function referenceLabel(state: EditorState, node: SyntaxNode): string {
  const [open, close] = node.getChildren('LinkMark')
  const label = node.getChild('LinkLabel')
  const named = label && state.sliceDoc(label.from + 1, label.to - 1)
  return named || (open && close ? state.sliceDoc(open.to, close.from) : '')
}

export function referencesFrom({
  references,
  footnotes,
}: ParseEnv): References {
  return {
    links: new Map(
      Object.entries(references ?? {}).map(([label, { href }]) => [
        label,
        href,
      ]),
    ),
    footnotes: new Map(
      Object.entries(footnotes?.refs ?? {}).flatMap(([key, index]) =>
        index < 0 ? [] : [[key.slice(1), index + 1] as const],
      ),
    ),
  }
}

export function definitionOf(label: string, { links }: References) {
  const href = links.get(normalizeLabel(label))
  return href === undefined ? null : `[${label}]: <${href}>`
}

export function withReferences(source: string, references: References): string {
  const numbered = source.replace(
    CODE_OR_FOOTNOTE_RE,
    (match, _code, label?: string) => {
      const number = label && references.footnotes.get(label)
      return number
        ? `<sup class="footnote-ref"><a href="#fn${number}">\\[${number}\\]</a></sup>`
        : match
    },
  )
  const definitions = new Set(
    [...source.matchAll(LABEL_RE)].flatMap(
      ([, label]) => definitionOf(label!, references) ?? [],
    ),
  )
  return definitions.size > 0
    ? `${numbered}\n\n${[...definitions].join('\n')}`
    : numbered
}

export function footnoteOpener(
  referencesOf: (state: EditorState) => References,
) {
  const labelAt = (state: EditorState, target: EventTarget | null) => {
    if (!(target instanceof Element)) return null
    const own = target
      .closest(`[${FOOTNOTE_ATTR}]`)
      ?.getAttribute(FOOTNOTE_ATTR)
    if (own) return own
    const number = /^#fn(\d+)$/.exec(
      target.closest(`.${BLOCK_CLASS} .footnote-ref a`)?.getAttribute('href') ??
        '',
    )?.[1]
    for (const [label, at] of referencesOf(state).footnotes)
      if (at === Number(number)) return label
    return null
  }

  return ViewPlugin.define((view) => {
    const listening = new AbortController()
    const options = { capture: true, signal: listening.signal }

    function keepCaret(event: MouseEvent) {
      if (event.button !== 0 || labelAt(view.state, event.target) === null)
        return
      event.preventDefault()
      event.stopPropagation()
    }

    function open(event: MouseEvent) {
      const label = labelAt(view.state, event.target)
      if (label === null) return
      event.preventDefault()
      event.stopPropagation()
      const { doc } = view.state
      for (let n = 1; n <= doc.lines; n++) {
        const line = doc.line(n)
        if (!line.text.trimStart().startsWith(`[^${label}]:`)) continue
        view.dispatch({
          effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
        })
        return
      }
    }

    view.contentDOM.addEventListener('mousedown', keepCaret, options)
    view.contentDOM.addEventListener('click', open, options)
    return { destroy: () => listening.abort() }
  })
}
