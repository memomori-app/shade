import { CONTENT_CLASS } from '@memomori-app/charon/syntax'
import { StateEffect, StateField } from '@codemirror/state'
import { WidgetType, type EditorView } from '@codemirror/view'
import { boundedCache } from '@memomori-app/shade/core/utils/bounded-cache'

export const BLOCK_CLASS = 'cm-live-block'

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

export type DrawSource = (
  el: HTMLElement,
  source: string,
  kind: DrawnKind,
  round?: number,
) => (() => void) | void

export const redrawLiveView = StateEffect.define<null>()

export const drawingRound = StateField.define<number>({
  create: () => 0,
  update: (round, { effects }) =>
    effects.some((effect) => effect.is(redrawLiveView)) ? round + 1 : round,
})

type CachedHtml = { html: string; round: number }

export function drawHtml(
  render: (source: string) => Promise<string>,
): DrawSource {
  const drawn = boundedCache<CachedHtml>(MAX_DRAWN)
  const inflight = new Map<string, Promise<string>>()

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

  function renderOnce(source: string, round: number): Promise<string> {
    const key = `${round}\0${source}`
    const pending = inflight.get(key)
    if (pending) return pending
    const promise = render(source).finally(() => {
      if (inflight.get(key) === promise) inflight.delete(key)
    })
    inflight.set(key, promise)
    return promise
  }

  return (el, source, kind, round = 0) => {
    const cached = drawn.get(source)
    if (cached !== undefined) {
      show(el, cached.html, kind)
      if (cached.round === round) return
    } else {
      el.textContent = source
      el.style.visibility = 'hidden'
    }
    let active = true
    void renderOnce(source, round)
      .then((html) => {
        drawn.set(source, { html, round })
        if (!active) return
        if (
          cached !== undefined &&
          html === cached.html &&
          !el.style.visibility
        )
          return
        show(el, html, kind)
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
  ) {
    super()
  }

  eq(other: DrawnWidget) {
    return (
      other.source === this.source &&
      other.kind === this.kind &&
      other.indent === this.indent &&
      other.round === this.round
    )
  }

  toDOM(view: EditorView) {
    const inline = this.kind === 'inline'
    const el = document.createElement(inline ? 'span' : 'div')
    el.className = inline ? 'cm-live-drawn' : BLOCK_CLASS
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
