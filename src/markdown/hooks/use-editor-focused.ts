import { useSyncExternalStore, type RefObject } from 'react'
import type { EditorView } from '@codemirror/view'

function subscribe(onChange: () => void) {
  document.addEventListener('focusin', onChange)
  document.addEventListener('focusout', onChange)
  return () => {
    document.removeEventListener('focusin', onChange)
    document.removeEventListener('focusout', onChange)
  }
}

export function useEditorFocused(viewRef: RefObject<EditorView | null>) {
  return useSyncExternalStore(
    subscribe,
    () =>
      document.activeElement !== null &&
      document.activeElement === viewRef.current?.contentDOM,
    () => false,
  )
}
