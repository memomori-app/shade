import {
  StateEffect,
  StateField,
  type EditorState,
  type Extension,
} from '@codemirror/state'
import { ViewPlugin, type EditorView } from '@codemirror/view'

export type Span = { from: number; to: number }

export function firstEndingAtOrAfter(
  spans: readonly Span[],
  pos: number,
): number {
  let lo = 0
  let hi = spans.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (spans[mid]!.to < pos) lo = mid + 1
    else hi = mid
  }
  return lo
}

export function spanAt<T extends Span>(
  spans: readonly T[],
  pos: number,
): T | undefined {
  const span = spans[firstEndingAtOrAfter(spans, pos)]
  return span && span.from <= pos ? span : undefined
}

const carets = (state: EditorState): Span[] =>
  state.selection.ranges.map(({ head }) => ({ from: head, to: head }))

type Reveal = {
  focused: boolean
  pressed: boolean
  spans: readonly Span[]
}

const BLURRED: Reveal = { focused: false, pressed: false, spans: [] }

const setFocused = StateEffect.define<boolean>()
export const holdReveal = StateEffect.define<boolean>()

const revealField = StateField.define<Reveal>({
  create: () => BLURRED,
  update(value, tr) {
    let { focused, pressed } = value
    for (const effect of tr.effects) {
      if (effect.is(setFocused)) focused = effect.value
      if (effect.is(holdReveal)) pressed = effect.value
    }
    const changed = focused !== value.focused || pressed !== value.pressed
    const moved = tr.selection && focused && !pressed
    if (!changed && !tr.docChanged && !moved) return value
    if (pressed)
      return {
        focused,
        pressed,
        spans: value.spans.map(({ from, to }) => ({
          from: tr.changes.mapPos(from),
          to: tr.changes.mapPos(to),
        })),
      }
    return focused ? { focused, pressed, spans: carets(tr.state) } : BLURRED
  },
})

const TOUCH_MOUSE_MS = 1000

export const opensMenu = ({ button, ctrlKey }: MouseEvent) =>
  button === 2 ||
  (button === 0 && ctrlKey && /Mac|iP(hone|ad)/.test(navigator.platform))

const pointerHold = ViewPlugin.fromClass(
  class {
    held: AbortController | null = null
    touchedAt = -Infinity

    constructor(readonly view: EditorView) {}

    hold() {
      this.held?.abort()
      const controller = new AbortController()
      this.held = controller
      const { signal } = controller
      const release = () => {
        if (this.held !== controller) return
        this.held = null
        controller.abort()
        this.view.dispatch({
          effects: [holdReveal.of(false), setFocused.of(this.view.hasFocus)],
        })
      }
      for (const type of ['mouseup', 'dragend', 'blur'])
        window.addEventListener(type, release, { signal })
      this.view.dispatch({ effects: holdReveal.of(true) })
    }

    destroy() {
      this.held?.abort()
      this.held = null
    }
  },
  {
    eventHandlers: {
      touchend(event) {
        this.touchedAt = event.timeStamp
      },
      mousedown(event) {
        const fromTouch = event.timeStamp - this.touchedAt < TOUCH_MOUSE_MS
        if (event.button === 0 && !fromTouch && !opensMenu(event)) this.hold()
      },
    },
  },
)

const focusTracking = ViewPlugin.define((view) => {
  let destroyed = false
  let pending = false
  const outdated = () => {
    const reveal = view.state.field(revealField, false)
    return reveal !== undefined && reveal.focused !== view.hasFocus
  }
  const sync = () => {
    pending = false
    if (!destroyed && outdated())
      view.dispatch({ effects: setFocused.of(view.hasFocus) })
  }
  return {
    update() {
      if (!pending && outdated()) {
        pending = true
        queueMicrotask(sync)
      }
    },
    destroy() {
      destroyed = true
    },
  }
})

export function revealTracking(focused: boolean): Extension {
  return [
    revealField.init((state) =>
      focused ? { ...BLURRED, focused, spans: carets(state) } : BLURRED,
    ),
    focusTracking,
    pointerHold,
  ]
}

export function revealChanged(before: EditorState, after: EditorState) {
  return before.field(revealField, false) !== after.field(revealField, false)
}

export const isFocused = (state: EditorState) =>
  state.field(revealField).focused

export function revealSpans(state: EditorState): readonly Span[] {
  return state.field(revealField).spans
}

export function isRevealed(state: EditorState, from: number, to: number) {
  return revealSpans(state).some((span) => span.from <= to && span.to >= from)
}
