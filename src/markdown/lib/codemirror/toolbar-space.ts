import { EditorView } from '@codemirror/view'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'

export const TOOLBAR_ATTR = 'data-editor-toolbar'

export const toolbarSpace = EditorView.scrollMargins.of(({ dom }) => {
  const scroller = nearestScroller(dom) ?? dom.ownerDocument
  const toolbar = scroller.querySelector<HTMLElement>(`[${TOOLBAR_ATTR}]`)
  return toolbar && { bottom: toolbar.offsetHeight }
})
