import {
  StateEffect,
  type Compartment,
  type Extension,
} from '@codemirror/state'
import type { EditorView } from '@codemirror/view'

export function attach(
  view: EditorView,
  compartment: Compartment,
  extension: Extension,
) {
  const current = compartment.get(view.state)
  if (current === extension) return
  view.dispatch({
    effects:
      current === undefined
        ? StateEffect.appendConfig.of(compartment.of(extension))
        : compartment.reconfigure(extension),
  })
}
