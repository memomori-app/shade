import type { Command, KeyBinding } from '@codemirror/view'
import type { KeyEventLike } from '@memomori-app/shade/core/lib/shortcuts'

export function createCmBinding<Id extends string>({
  matchesShortcut,
}: {
  matchesShortcut: (event: KeyEventLike, id: Id) => boolean
}) {
  return (id: Id, run: Command): KeyBinding => ({
    any: (view, event) => matchesShortcut(event, id) && run(view),
  })
}
