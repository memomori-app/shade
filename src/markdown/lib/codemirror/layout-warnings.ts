import { StateEffect, StateField } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view'
import { findUnknownOptions } from '@memomori-app/charon/container-options'
import type { Containers, UnknownOption } from '@memomori-app/charon/containers'

const CHECK_AFTER_MS = 400

export function warningOf({
  container,
  option,
  known,
  needsValue,
}: UnknownOption) {
  if (needsValue) return `${container} needs ${option}="…" with a value.`
  const taken = known.length
    ? `It takes ${known.join(', ')}.`
    : 'It takes no options.'
  return `${container} has no option “${option}”. ${taken}`
}

const setWarnings = StateEffect.define<readonly Warning[]>()
type Warning = { from: number; to: number; message: string }

const warnings = StateField.define<readonly Warning[]>({
  create: () => [],
  update(value, tr) {
    for (const effect of tr.effects)
      if (effect.is(setWarnings)) return effect.value
    if (!tr.docChanged || !value.length) return value
    return value.flatMap(({ from, to, message }) =>
      tr.changes.touchesRange(from, to)
        ? []
        : [
            {
              from: tr.changes.mapPos(from),
              to: tr.changes.mapPos(to),
              message,
            },
          ],
    )
  },
  provide: (field) =>
    EditorView.decorations.compute([field, 'selection'], (state) => {
      const { head } = state.selection.main
      return Decoration.set(
        state
          .field(field)
          .filter(({ from, to }) => head < from || head > to)
          .map(({ from, to, message }) =>
            Decoration.mark({
              class: 'cm-layout-unknown',
              attributes: { title: message },
            }).range(from, to),
          ),
        true,
      )
    }),
})

const theme = EditorView.theme({
  '.cm-layout-unknown': {
    textDecoration: 'underline wavy var(--theme-warning)',
    textUnderlineOffset: '3px',
  },
})

export const layoutWarnings = (containers?: Containers) => [
  warnings,
  theme,
  ViewPlugin.define((view) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    function check() {
      const { doc } = view.state
      const found = findUnknownOptions(doc.toString(), { containers }).map(
        (unknown) => {
          const { from } = doc.line(unknown.line + 1)
          return {
            from: from + unknown.from,
            to: from + unknown.to,
            message: warningOf(unknown),
          }
        },
      )
      if (found.length || view.state.field(warnings).length)
        view.dispatch({ effects: setWarnings.of(found) })
    }
    function checkSoon() {
      clearTimeout(timer)
      timer = setTimeout(check, CHECK_AFTER_MS)
    }
    checkSoon()
    return {
      update(update: ViewUpdate) {
        if (update.docChanged) checkSoon()
      },
      destroy: () => clearTimeout(timer),
    }
  }),
]
