import { useEffect, useState } from 'react'
import { ensureSyntaxTree, language, syntaxTree } from '@codemirror/language'
import { Compartment, type Text } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { attach } from '@memomori-app/shade/code/lib/codemirror/attach'
import { freshDocument } from '@memomori-app/shade/code/lib/codemirror/sync-annotation'
import {
  countMarkdown,
  type TextCounts,
} from '@memomori-app/shade/markdown/lib/count-text'

const SETTLE_MS = 150
const PARSE_BUDGET_MS = 25

const counting = new Compartment()
const totals = new WeakMap<Text, TextCounts>()

export type NoteCounts = TextCounts & { selected?: TextCounts }

export function useTextCounts(view: EditorView | null): NoteCounts | null {
  const [counts, setCounts] = useState<NoteCounts | null>(null)

  useEffect(() => {
    if (!view) return
    let timer: ReturnType<typeof setTimeout>

    const count = () => {
      if (!view.dom.isConnected) return
      const { state } = view
      const ranges = state.selection.ranges.filter(({ empty }) => !empty)
      const known = totals.get(state.doc)
      if (known && ranges.length === 0) return setCounts(known)

      const parsed = ensureSyntaxTree(state, state.doc.length, PARSE_BUDGET_MS)
      if (!parsed && state.facet(language)) return schedule()
      const tree = parsed ?? syntaxTree(state)
      const total = known ?? countMarkdown(state, tree)
      if (parsed) totals.set(state.doc, total)
      setCounts(
        ranges.length === 0
          ? total
          : { ...total, selected: countMarkdown(state, tree, ranges) },
      )
    }
    const schedule = (delay = SETTLE_MS) => {
      clearTimeout(timer)
      timer = setTimeout(count, delay)
    }
    const start = () => {
      setCounts(totals.get(view.state.doc) ?? null)
      schedule(0)
    }

    start()
    attach(
      view,
      counting,
      EditorView.updateListener.of((update) => {
        const fresh = update.transactions.some(({ effects }) =>
          effects.some((effect) => effect.is(freshDocument)),
        )
        if (fresh) start()
        else if (
          update.docChanged ||
          update.selectionSet ||
          update.startState.facet(language) !== update.state.facet(language)
        )
          schedule()
      }),
    )
    return () => {
      clearTimeout(timer)
      attach(view, counting, [])
    }
  }, [view])

  return counts
}
