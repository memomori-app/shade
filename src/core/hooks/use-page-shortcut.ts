import { useEffect, type RefObject } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import type { KeyEventLike } from '@memomori-app/shade/core/lib/shortcuts'
import {
  isEditingTarget,
  overlayIsOpen,
} from '@memomori-app/shade/core/utils/is-editing-target'

type Binding = {
  matches: (event: KeyEventLike) => boolean
  rank: number
  within: RefObject<Element | null> | undefined
  run: RefObject<(() => void) | undefined>
}

export const shortcutRank = { selection: -1, page: 0, menu: 1 } as const

const bindings: Binding[] = []

function dispatch(event: KeyboardEvent) {
  if (event.defaultPrevented || overlayIsOpen()) return
  const field = isEditingTarget(event) ? (event.target as Node) : null
  let winner: (() => void) | undefined
  let winnerRank = -Infinity
  for (let i = bindings.length - 1; i >= 0; i--) {
    const { matches, rank, run, within } = bindings[i]
    const current = run.current
    if (field && !within?.current?.contains(field)) continue
    if (!current || rank <= winnerRank || !matches(event)) continue
    winner = current
    winnerRank = rank
  }
  if (!winner) return
  event.preventDefault()
  winner()
}

export function createPageShortcut<Id extends string>(
  matchesShortcut: (event: KeyEventLike, id: Id) => boolean,
) {
  return function usePageShortcut(
    id: Id,
    run: (() => void) | undefined,
    rank: number = shortcutRank.page,
    within?: RefObject<Element | null>,
  ) {
    const handler = useLatest(run)
    const active = run !== undefined

    useEffect(() => {
      if (!active) return
      const binding: Binding = {
        matches: (event) => matchesShortcut(event, id),
        rank,
        within,
        run: handler,
      }
      if (bindings.length === 0) document.addEventListener('keydown', dispatch)
      bindings.push(binding)
      return () => {
        bindings.splice(bindings.indexOf(binding), 1)
        if (bindings.length === 0)
          document.removeEventListener('keydown', dispatch)
      }
    }, [id, rank, handler, active, within])
  }
}
