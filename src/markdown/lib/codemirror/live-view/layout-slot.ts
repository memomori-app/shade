import { CONTENT_CLASS } from '@memomori-app/charon/syntax'
import type { DrawSource } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import type { LayoutPiece } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'

export const SLOT_CLASS = 'cm-live-slot'
export const HOLE_CLASS = 'cm-live-hole'

const TASK_BOX = 'input.task-list-item-checkbox:disabled'
const DRAW_WITHIN_MS = 2000

type Lines = {
  box: DOMRect
  copy: (className: string) => HTMLElement
}

type Drawing = {
  el: HTMLElement
  source: string
  round: number
  erase: (() => void) | void
}

export class LayoutSlot {
  readonly el = document.createElement('div')
  private readonly observer = new MutationObserver(() => this.drew())
  private whenDrawn: (() => void) | null = null
  piece!: LayoutPiece
  source = ''
  private drawing: Drawing | null = null
  private previous: HTMLElement | null = null
  private waiting: (() => void) | null = null

  constructor(readonly draw: DrawSource) {
    this.el.className = SLOT_CLASS
    this.observer.observe(this.el, { childList: true, subtree: true })
  }

  get isHole() {
    return this.el.classList.contains(HOLE_CLASS)
  }

  show(piece: LayoutPiece, round: number) {
    this.take(piece, false)
    if (this.drawing?.source === piece.source && this.drawing.round === round)
      return
    this.stopWaiting()
    const old = this.drawing
    this.drawing = null
    if (!piece.source) {
      this.discard(old)
      this.el.replaceChildren()
      return
    }
    const el = document.createElement('div')
    el.className = 'cm-live-slot-drawn'
    const shown = this.previous ?? old?.el ?? null
    if (old && shown !== old.el) this.discard(old)
    this.el.replaceChildren(...(shown ? [shown] : []), el)
    this.previous = null
    this.drawing = {
      el,
      source: piece.source,
      round,
      erase: this.draw(el, piece.source, 'layout', round),
    }
    if (shown) this.swapWhenDrawn(el, shown, old?.el === shown ? old : null)
  }

  hold(piece: LayoutPiece) {
    this.take(piece, true)
    this.stopWaiting()
    this.discard(this.drawing)
    this.drawing = null
    this.previous = null
    this.el.replaceChildren()
  }

  keep(lines: Lines | null) {
    if (!lines || !this.isHole) return
    this.previous = lines.copy('cm-live-slot-lines')
    const { top, height } = this.el.getBoundingClientRect()
    const skipped = lines.box.top - top
    if (skipped > 1) {
      this.previous.style.paddingTop = `${skipped}px`
      this.previous.style.height = `${height}px`
    }
  }

  mirror(lines: Lines) {
    this.el.replaceChildren(lines.copy('cm-live-slot-mirror'))
  }

  destroy() {
    this.observer.disconnect()
    this.stopWaiting()
    this.discard(this.drawing)
    this.drawing = null
    this.el.remove()
  }

  private take(piece: LayoutPiece, hole: boolean) {
    this.piece = piece
    this.source = piece.source
    this.el.classList.toggle(HOLE_CLASS, hole)
    this.el.classList.toggle('cm-live-slot-empty', !piece.source && !piece.gap)
    this.el.classList.toggle('cm-live-slot-gap', piece.gap && !hole)
    if (!hole) this.el.style.height = ''
  }

  private discard(drawing: Drawing | null) {
    drawing?.erase?.()
  }

  private drew() {
    for (const box of this.el.querySelectorAll<HTMLInputElement>(TASK_BOX))
      box.disabled = false
    this.whenDrawn?.()
  }

  private swapWhenDrawn(el: HTMLElement, shown: Element, old: Drawing | null) {
    el.classList.add('cm-live-slot-waiting')
    const finish = () => {
      clearTimeout(timer)
      this.waiting = this.whenDrawn = null
      el.classList.remove('cm-live-slot-waiting')
      shown.remove()
      this.discard(old)
    }
    const timer = setTimeout(finish, DRAW_WITHIN_MS)
    this.waiting = finish
    this.whenDrawn = () => {
      if (el.querySelector(`.${CONTENT_CLASS}`)?.firstElementChild) finish()
    }
    this.whenDrawn()
  }

  private stopWaiting() {
    this.waiting?.()
  }
}
