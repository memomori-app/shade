import {
  autocompletion,
  type CompletionContext,
  type CompletionSource,
} from '@codemirror/autocomplete'
import { Facet } from '@codemirror/state'
import { EditorView, tooltips } from '@codemirror/view'

const SIDE_SPACE = 16
const END_SPACE = 8

const clearOfEdges = tooltips({
  tooltipSpace: () => ({
    left: SIDE_SPACE,
    top: END_SPACE,
    right: document.documentElement.clientWidth - SIDE_SPACE,
    bottom: window.innerHeight - END_SPACE,
  }),
})

const listTheme = EditorView.baseTheme({
  '.cm-tooltip.cm-tooltip-autocomplete > ul': {
    boxSizing: 'border-box',
    maxWidth: `calc(100vw - ${2 * SIDE_SPACE + 2}px) !important`,
  },
})

async function firstResult(context: CompletionContext) {
  for (const source of context.state.facet(noteCompletion)) {
    const result = await source(context)
    if (result) return result
  }
  return null
}

export const noteCompletion = Facet.define<CompletionSource>({
  enables: [
    autocompletion({ override: [firstResult], activateOnTyping: true }),
    clearOfEdges,
    listTheme,
  ],
})
