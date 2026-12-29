import {
  StateEffect,
  StateField,
  type EditorState,
  type Extension,
} from '@codemirror/state'
import { ViewPlugin, type EditorView } from '@codemirror/view'

export type Span = { from: number; to: number }

const carets = (state: EditorState): Span[] =>
  state.selection.ranges.map(({ head }) => ({ from: head, to: head }))

type Reveal = { focused: boolean; pressed: boolean; spans: readonly Span[] }

const setFocused = StateEffect.define<boolean>()
const setPressed = StateEffect.define<boolean>()

const revealField = StateField.define<Reveal>({
  create: () => ({ focused: false, pressed: false, spans: [] }),
  update(value, tr) {
    let { focused, pressed } = value
    for (const effect of tr.effects) {
      if (effect.is(setFocused)) focused = effect.value
      if (effect.is(setPressed)) pressed = effect.value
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
    return {
      focused,
      pressed,
      spans: focused ? carets(tr.state) : [],
    }
  },
})

const TOUCH_MOUSE_MS = 1000

const pointerHold = ViewPlugin.fromClass(
  class {
    held: AbortController | null = null
    touchedAt = -Infinity

    constructor(readonly view: EditorView) {}

    hold() {
      this.held?.abort()
      this.held = new AbortController()
      const { signal } = this.held
      const release = () => {
        this.held?.abort()
        this.view.dispatch({
          effects: [setPressed.of(false), setFocused.of(this.view.hasFocus)],
        })
      }
      for (const type of ['mouseup', 'dragend', 'blur'])
        window.addEventListener(type, release, { signal })
      this.view.dispatch({ effects: setPressed.of(true) })
    }

    destroy() {
      this.held?.abort()
    }
  },
  {
    eventHandlers: {
      touchend(event) {
        this.touchedAt = event.timeStamp
      },
      mousedown(event) {
        const fromTouch = event.timeStamp - this.touchedAt < TOUCH_MOUSE_MS
        if (event.button === 0 && !fromTouch) this.hold()
      },
    },
  },
)

const focusTracking = ViewPlugin.define((view) => {
  let destroyed = false
  const outdated = () => {
    const reveal = view.state.field(revealField, false)
    return reveal !== undefined && reveal.focused !== view.hasFocus
  }
  const sync = () => {
    if (!destroyed && outdated())
      view.dispatch({ effects: setFocused.of(view.hasFocus) })
  }
  return {
    update() {
      if (outdated()) queueMicrotask(sync)
    },
    destroy() {
      destroyed = true
    },
  }
})

export function revealTracking(focused: boolean): Extension {
  return [
    revealField.init((state) => ({
      focused,
      pressed: false,
      spans: focused ? carets(state) : [],
    })),
    focusTracking,
    pointerHold,
  ]
}

export function revealChanged(before: EditorState, after: EditorState) {
  return before.field(revealField, false) !== after.field(revealField, false)
}

export const revealedSpans = (state: EditorState) =>
  state.field(revealField).spans

export function isRevealed(state: EditorState, from: number, to: number) {
  return state
    .field(revealField)
    .spans.some((span) => span.from <= to && span.to >= from)
}
