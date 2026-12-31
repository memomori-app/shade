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
  view.dispatch({
    effects:
      compartment.get(view.state) === undefined
        ? StateEffect.appendConfig.of(compartment.of(extension))
        : compartment.reconfigure(extension),
  })
}
