import { syntaxTree } from '@codemirror/language'
import { WidgetType, type EditorView } from '@codemirror/view'
import { Check, Copy } from 'lucide-react'
import {
  COPIED_MS,
  COPY_FAILED_MESSAGE,
} from '@memomori-app/shade/core/hooks/use-copy-to-clipboard'
import { notifyToast } from '@memomori-app/shade/core/state/contexts/toast-context'
import { drawIcon } from '@memomori-app/shade/markdown/lib/codemirror/draw-icon'
import { enclosingNodes } from '@memomori-app/shade/markdown/lib/codemirror/inside-nodes'

const ICON_SIZE = 14

function codeAt({ state }: EditorView, pos: number) {
  for (const node of enclosingNodes(syntaxTree(state), pos, -1))
    if (node.name === 'FencedCode')
      return node
        .getChildren('CodeText')
        .map(({ from, to }) => state.sliceDoc(from, to))
        .join('')
  return ''
}

export class CopyCodeWidget extends WidgetType {
  eq() {
    return true
  }

  toDOM(view: EditorView) {
    const button = document.createElement('button')
    button.type = 'button'
    button.tabIndex = -1
    button.className = 'cm-live-copy'
    button.contentEditable = 'false'
    const show = (icon: typeof Copy, label: string) => {
      button.replaceChildren(drawIcon(icon, ICON_SIZE))
      button.setAttribute('aria-label', label)
      button.title = label
    }
    show(Copy, 'Copy code')
    let timer: ReturnType<typeof setTimeout> | undefined
    button.addEventListener('mousedown', (event) => event.preventDefault())
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeAt(view, view.posAtDOM(button)))
      } catch {
        notifyToast({ message: COPY_FAILED_MESSAGE, danger: true })
        return
      }
      show(Check, 'Copied')
      clearTimeout(timer)
      timer = setTimeout(() => show(Copy, 'Copy code'), COPIED_MS)
    })
    return button
  }
}
