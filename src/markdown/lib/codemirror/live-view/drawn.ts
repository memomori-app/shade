import { CONTENT_CLASS } from '@memomori-app/charon/syntax'
import { StateEffect, StateField } from '@codemirror/state'
import { WidgetType, type EditorView } from '@codemirror/view'
import { boundedCache } from '@memomori-app/shade/core/utils/bounded-cache'

export const BLOCK_CLASS = 'cm-live-block'
export const PREVIEW_CLASS = 'cm-live-preview'

export const INTERACTIVE =
  'a, button, input, select, textarea, summary, video, audio, iframe, canvas, [role="button"], [role="slider"], .media-skin, [data-embedded-reader]'

const MAX_DRAWN = 500

export type DrawnKind =
  | 'inline'
  | 'math'
  | 'table'
  | 'image'
  | 'callout'
  | 'fence'
  | 'html'
  | 'layout'

export type DrawSource = (
  el: HTMLElement,
  source: string,
  kind: DrawnKind,
  round: number,
) => (() => void) | void

export const redrawLiveView = StateEffect.define<null>()

export const drawingRound = StateField.define<number>({
  create: () => 0,
  update: (round, { effects }) =>
    effects.some((effect) => effect.is(redrawLiveView)) ? round + 1 : round,
})

type CachedHtml = { html: string; round: number; started: number }
type Render = { started: number; html: Promise<string> }

export function drawHtml(
  render: (source: string) => Promise<string>,
): DrawSource {
  const drawn = boundedCache<CachedHtml>(MAX_DRAWN)
  const inflight = new Map<string, Render>()
  let renders = 0

  function show(el: HTMLElement, html: string, kind: DrawnKind) {
    const template = document.createElement('template')
    template.innerHTML = html
    if (kind === 'inline') {
      const paragraph = template.content.querySelector('p')
      el.replaceChildren(...(paragraph ?? template.content).childNodes)
      return
    }
    const content = document.createElement('div')
    content.className = CONTENT_CLASS
    content.append(template.content)
    el.replaceChildren(content)
  }

  function renderOnce(source: string, round: number): Render {
    const key = `${round}\0${source}`
    const pending = inflight.get(key)
    if (pending) return pending
    const html = render(source).finally(() => inflight.delete(key))
    const begun = { started: ++renders, html }
    inflight.set(key, begun)
    return begun
  }

  return (el, source, kind, round) => {
    const cached = drawn.get(source)
    if (cached !== undefined) {
      show(el, cached.html, kind)
      if (cached.round === round) return
    } else {
      el.textContent = source
      el.style.visibility = 'hidden'
    }
    let active = true
    const { started, html: rendering } = renderOnce(source, round)
    void rendering
      .then((html) => {
        if (started >= (drawn.get(source)?.started ?? 0))
          drawn.set(source, { html, round, started })
        if (active && html !== cached?.html) show(el, html, kind)
      })
      .catch((error) => {
        console.warn('Failed to draw Markdown', error)
      })
      .finally(() => {
        if (active) el.style.visibility = ''
      })
    return () => {
      active = false
    }
  }
}

const cleanups = new WeakMap<HTMLElement, () => void>()
const observers = new WeakMap<EditorView, ResizeObserver>()

function observerFor(view: EditorView): ResizeObserver {
  let observer = observers.get(view)
  if (!observer) {
    observer = new ResizeObserver(() => view.requestMeasure())
    observers.set(view, observer)
  }
  return observer
}

export class DrawnWidget extends WidgetType {
  constructor(
    readonly source: string,
    readonly kind: DrawnKind,
    readonly round: number,
    readonly draw: DrawSource,
    readonly indent = 0,
    readonly isPreview = false,
  ) {
    super()
  }

  private drawsSame(other: DrawnWidget) {
    return (
      other.source === this.source &&
      other.kind === this.kind &&
      other.indent === this.indent &&
      other.round === this.round
    )
  }

  eq(other: DrawnWidget) {
    return this.drawsSame(other) && other.isPreview === this.isPreview
  }

  updateDOM(el: HTMLElement, _view: EditorView, from: DrawnWidget) {
    if (!this.drawsSame(from)) return false
    el.classList.toggle(PREVIEW_CLASS, this.isPreview)
    return true
  }

  toDOM(view: EditorView) {
    const inline = this.kind === 'inline'
    const el = document.createElement(inline ? 'span' : 'div')
    el.className = inline ? 'cm-live-drawn' : BLOCK_CLASS
    if (this.isPreview) el.classList.add(PREVIEW_CLASS)
    if (this.indent > 0) el.style.paddingInlineStart = `${this.indent}ch`
    const erase = this.draw(el, this.source, this.kind, this.round)
    const observer = observerFor(view)
    observer.observe(el)
    cleanups.set(el, () => {
      observer.unobserve(el)
      erase?.()
    })
    return el
  }

  destroy(el: HTMLElement) {
    cleanups.get(el)?.()
    cleanups.delete(el)
  }

  ignoreEvent(event: Event) {
    return (
      event.target instanceof Element &&
      event.target.closest(INTERACTIVE) !== null
    )
  }
}
