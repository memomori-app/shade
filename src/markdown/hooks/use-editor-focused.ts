import { useSyncExternalStore, type RefObject } from 'react'
import type { EditorView } from '@codemirror/view'
import { LINK_FORM_ATTR } from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import { TOOLBAR_ATTR } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'

function subscribe(onChange: () => void) {
  document.addEventListener('focusin', onChange)
  document.addEventListener('focusout', onChange)
  return () => {
    document.removeEventListener('focusin', onChange)
    document.removeEventListener('focusout', onChange)
  }
}

function isInToolbarMenu(el: Element): boolean {
  const id = el.closest('[role="menu"]')?.getAttribute('aria-labelledby')
  const opener = id && document.getElementById(id)
  return (
    !!opener &&
    (!!opener.closest(`[${TOOLBAR_ATTR}]`) || isInToolbarMenu(opener))
  )
}

export function useEditorFocused(viewRef: RefObject<EditorView | null>) {
  return useSyncExternalStore(
    subscribe,
    () => {
      const { activeElement } = document
      return (
        activeElement !== null &&
        (activeElement === viewRef.current?.contentDOM ||
          activeElement.closest(`[${LINK_FORM_ATTR}]`) !== null ||
          isInToolbarMenu(activeElement))
      )
    },
    () => false,
  )
}
