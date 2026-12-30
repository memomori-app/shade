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
) => (() => void) | void

export const redrawLiveView = StateEffect.define<null>()

export const drawingRound = StateField.define<number>({
  create: () => 0,
  update: (round, { effects }) =>
    effects.some((effect) => effect.is(redrawLiveView)) ? round + 1 : round,
})

export function drawHtml(
  render: (source: string) => Promise<string>,
): DrawSource {
  const drawn = boundedCache<string>(MAX_DRAWN)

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

  async function fill(el: HTMLElement, source: string, kind: DrawnKind) {
    try {
      const html = await render(source)
      if (html === drawn.get(source) && !el.style.visibility) return
      drawn.set(source, html)
      show(el, html, kind)
    } catch (error) {
      console.warn('Failed to draw Markdown', error)
    } finally {
      el.style.visibility = ''
    }
  }

  return (el, source, kind) => {
    const html = drawn.get(source)
    if (html === undefined) {
      el.textContent = source
      el.style.visibility = 'hidden'
    } else {
      show(el, html, kind)
    }
    void fill(el, source, kind)
  }
}

const cleanups = new WeakMap<HTMLElement, () => void>()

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
    const erase = this.draw(el, this.source, this.kind)
    const resized = new ResizeObserver(() => view.requestMeasure())
    resized.observe(el)
    cleanups.set(el, () => {
      resized.disconnect()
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
