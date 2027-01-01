import {
  autocompletion,
  type CompletionContext,
  type CompletionSource,
} from '@codemirror/autocomplete'
import { Facet } from '@codemirror/state'

async function firstResult(context: CompletionContext) {
  for (const source of context.state.facet(noteCompletion)) {
    const result = await source(context)
    if (result) return result
  }
  return null
}

export const noteCompletion = Facet.define<CompletionSource>({
  enables: autocompletion({ override: [firstResult], activateOnTyping: true }),
})
