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

type Reveal =
  | { kind: 'blurred'; spans: readonly [] }
  | { kind: 'focused'; spans: readonly Span[] }
  | { kind: 'pressed'; focused: boolean; spans: readonly Span[] }

const BLURRED: Reveal = { kind: 'blurred', spans: [] }

const setFocused = StateEffect.define<boolean>()
const setPressed = StateEffect.define<boolean>()

function isFocused(reveal: Reveal): boolean {
  return (
    reveal.kind === 'focused' || (reveal.kind === 'pressed' && reveal.focused)
  )
}

const revealField = StateField.define<Reveal>({
  create: () => BLURRED,
  update(value, tr) {
    let focused = isFocused(value)
    let pressed = value.kind === 'pressed'
    for (const effect of tr.effects) {
      if (effect.is(setFocused)) focused = effect.value
      if (effect.is(setPressed)) pressed = effect.value
    }
    const changed =
      focused !== isFocused(value) || pressed !== (value.kind === 'pressed')
    const moved = tr.selection !== undefined && focused && !pressed
    if (!changed && !tr.docChanged && !moved) return value
    if (pressed)
      return {
        kind: 'pressed',
        focused,
        spans: value.spans.map(({ from, to }) => ({
          from: tr.changes.mapPos(from),
          to: tr.changes.mapPos(to),
        })),
      }
    return focused ? { kind: 'focused', spans: carets(tr.state) } : BLURRED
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
      const controller = new AbortController()
      this.held = controller
      const { signal } = controller
      const release = () => {
        if (this.held !== controller) return
        this.held = null
        controller.abort()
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
        if (event.button === 0 && !fromTouch) this.hold()
      },
    },
  },
)

const focusTracking = ViewPlugin.define((view) => {
  let destroyed = false
  let pending = false
  const outdated = () => {
    const reveal = view.state.field(revealField, false)
    return reveal !== undefined && isFocused(reveal) !== view.hasFocus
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
      focused ? { kind: 'focused', spans: carets(state) } : BLURRED,
    ),
    focusTracking,
    pointerHold,
  ]
}

export function revealChanged(before: EditorState, after: EditorState) {
  return before.field(revealField, false) !== after.field(revealField, false)
}

export function revealSpans(state: EditorState): readonly Span[] {
  return state.field(revealField).spans
}

export function isRevealed(state: EditorState, from: number, to: number) {
  const { spans } = state.field(revealField)
  for (let i = 0; i < spans.length; i++) {
    const span = spans[i]!
    if (span.from <= to && span.to >= from) return true
  }
  return false
}
