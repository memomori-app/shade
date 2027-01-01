import {
  autocompletion,
  type Completion,
  type CompletionContext,
  type CompletionSource,
} from '@codemirror/autocomplete'
import { Facet } from '@codemirror/state'
import { EditorView, tooltips } from '@codemirror/view'
import type { LucideIcon } from 'lucide-react'
import { keyboardViewportHeight } from '@memomori-app/shade/core/hooks/use-keyboard-viewport-height'
import { MARK_CLASS } from '@memomori-app/shade/core/components/atoms/highlight-match'
import { drawIcon } from '@memomori-app/shade/markdown/lib/codemirror/draw-icon'

export type CompletionRow = Completion & { Icon?: LucideIcon; match?: string }

const ICON_SIZE = 16
const ROW_CLASS = 'cm-note-completion'
const LIST = '.cm-tooltip.cm-tooltip-autocomplete'
const SIDE_SPACE = 16
const END_SPACE = 8

const clearOfEdges = tooltips({
  tooltipSpace: () => ({
    left: SIDE_SPACE,
    top: END_SPACE,
    right: document.documentElement.clientWidth - SIDE_SPACE,
    bottom: (keyboardViewportHeight() ?? window.innerHeight) - END_SPACE,
  }),
})

const listTheme = EditorView.theme({
  [LIST]: { borderRadius: '0.5rem !important' },
  [`${LIST} > ul`]: {
    boxSizing: 'border-box',
    width: '30rem',
    minWidth: '0',
    maxWidth: `calc(100vw - ${2 * SIDE_SPACE + 2}px)`,
    maxHeight: '23rem',
    padding: '0.25rem',
    scrollPadding: '0.25rem',
  },
  [`${LIST} > ul > li`]: {
    padding: '0.5rem 0.625rem !important',
    borderRadius: '0.375rem !important',
    lineHeight: '1.25rem',
  },
  [`${LIST} > ul > li > :not(.${ROW_CLASS})`]: { display: 'none' },
  [`${LIST} > ul > completion-section`]: {
    display: 'block',
    padding: '0.5rem 0.625rem 0.25rem !important',
    border: 'none !important',
    color: 'var(--theme-muted)',
    fontSize: '0.75rem',
    opacity: '1',
  },
})

function span(className: string, ...children: (Node | string)[]) {
  const el = document.createElement('span')
  el.className = className
  el.append(...children)
  return el
}

function highlighted(text: string, match: string): (Node | string)[] {
  const at = match === '' ? -1 : text.toLowerCase().indexOf(match)
  if (at === -1) return [text]
  const end = at + match.length
  const mark = document.createElement('mark')
  mark.className = MARK_CLASS
  mark.textContent = text.slice(at, end)
  return [text.slice(0, at), mark, text.slice(end)]
}

function drawRow(completion: Completion) {
  const { detail = '', Icon, ...row } = completion as CompletionRow
  const label = row.displayLabel ?? row.label
  const match = row.match?.toLowerCase() ?? ''
  const isInLabel = label.toLowerCase().includes(match)
  const el = span(`${ROW_CLASS} flex items-center gap-2 min-w-0`)
  if (Icon)
    el.append(span('flex shrink-0 text-faint', drawIcon(Icon, ICON_SIZE)))
  el.append(
    span(
      'truncate shrink-0 max-w-[calc(100%-1.5rem)]',
      ...highlighted(label, match),
    ),
    span(
      'truncate min-w-0 text-xs text-faint',
      ...highlighted(detail, isInLabel ? '' : match),
    ),
  )
  return el
}

async function firstResult(context: CompletionContext) {
  for (const source of context.state.facet(noteCompletion)) {
    const result = await source(context)
    if (result) return result
  }
  return null
}

export const noteCompletion = Facet.define<CompletionSource>({
  enables: [
    autocompletion({
      override: [firstResult],
      activateOnTyping: true,
      icons: false,
      addToOptions: [{ render: drawRow, position: 10 }],
    }),
    clearOfEdges,
    listTheme,
  ],
})
