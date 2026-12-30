import { Annotation, StateEffect, Transaction } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'

export const editorSyncAnnotation = Annotation.define<boolean>()

export const freshDocument = StateEffect.define<null>()

export const externalWriteAnnotations = [
  editorSyncAnnotation.of(true),
  Transaction.addToHistory.of(false),
]

export function syncEditorDoc(
  view: EditorView,
  doc: string,
  selection?: { anchor: number; head?: number },
) {
  const current = view.state.doc.toString()
  if (current === doc) return
  view.dispatch({
    changes: { from: 0, to: current.length, insert: doc },
    selection,
    annotations: externalWriteAnnotations,
  })
}
