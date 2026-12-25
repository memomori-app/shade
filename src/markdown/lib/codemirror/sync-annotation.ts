import { Annotation, StateEffect, Transaction } from '@codemirror/state'

export const editorSyncAnnotation = Annotation.define<boolean>()

export const freshDocument = StateEffect.define<null>()

export const externalWriteAnnotations = [
  editorSyncAnnotation.of(true),
  Transaction.addToHistory.of(false),
]
