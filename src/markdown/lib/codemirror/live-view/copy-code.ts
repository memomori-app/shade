import { WidgetType } from '@codemirror/view'
import { Check, Copy } from 'lucide-react'
import { drawIcon } from '@memomori-app/shade/markdown/lib/codemirror/draw-icon'

const COPIED_MS = 2000
const ICON_SIZE = 14

export class CopyCodeWidget extends WidgetType {
  constructor(readonly code: string) {
    super()
  }

  eq(other: CopyCodeWidget) {
    return other.code === this.code
  }

  toDOM() {
    const button = document.createElement('button')
    button.type = 'button'
    button.tabIndex = -1
    button.className = 'cm-live-copy'
    button.contentEditable = 'false'
    const copy = drawIcon(Copy, ICON_SIZE)
    const check = drawIcon(Check, ICON_SIZE)
    const show = (icon: HTMLElement, label: string) => {
      button.replaceChildren(icon)
      button.setAttribute('aria-label', label)
      button.title = label
    }
    show(copy, 'Copy code')
    let timer: ReturnType<typeof setTimeout> | undefined
    button.addEventListener('mousedown', (event) => event.preventDefault())
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(this.code)
      } catch (error) {
        console.warn('Failed to copy code', error)
        return
      }
      show(check, 'Copied')
      clearTimeout(timer)
      timer = setTimeout(() => show(copy, 'Copy code'), COPIED_MS)
    })
    return button
  }
}
