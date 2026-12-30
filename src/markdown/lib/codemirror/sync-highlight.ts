import { StateEffect, StateField, type Extension } from '@codemirror/state'
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view'

export const setSyncHighlight = StateEffect.define<{
  from: number
  to: number
} | null>()

const lineHighlight = Decoration.line({ class: 'cm-sync-highlight' })

const syncHighlightField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, tr) {
    let next = decorations.map(tr.changes)
    for (const effect of tr.effects) {
      if (!effect.is(setSyncHighlight)) continue
      if (!effect.value) {
        next = Decoration.none
        continue
      }
      const { doc } = tr.state
      const first = doc.lineAt(effect.value.from).number
      const last = doc.lineAt(effect.value.to).number
      const ranges = []
      for (let n = first; n <= last; n++) {
        ranges.push(lineHighlight.range(doc.line(n).from))
      }
      next = Decoration.set(ranges)
    }
    return next
  },
  provide: (field) => EditorView.decorations.from(field),
})

export const syncHighlight: Extension = [
  syncHighlightField,
  EditorView.theme({
    '.cm-line.cm-sync-highlight': {
      backgroundColor:
        'color-mix(in oklch, var(--theme-selected) 5%, transparent)',
    },
  }),
]
