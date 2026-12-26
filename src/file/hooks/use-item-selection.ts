import { useResetOn } from '@memomori-app/shade/core/hooks/use-reset-on'
import { useState } from 'react'
import { itemKey } from '@memomori-app/shade/file/state/domain/list-entry'

type Selectable = { kind: string; id: string }

export type SelectionState = { anchor: string | null } & (
  | { mode: 'explicit'; keys: ReadonlySet<string> }
  | { mode: 'all'; excluded: ReadonlySet<string> }
)

const EMPTY: SelectionState = {
  mode: 'explicit',
  keys: new Set(),
  anchor: null,
}

export function isKeySelected(state: SelectionState, key: string): boolean {
  return state.mode === 'all' ? !state.excluded.has(key) : state.keys.has(key)
}

function withKeys(
  state: SelectionState,
  keys: readonly string[],
  selected: boolean,
): SelectionState {
  const current = state.mode === 'explicit' ? state.keys : state.excluded
  const member = state.mode === 'explicit' ? selected : !selected
  const next = new Set(current)
  for (const key of keys) {
    if (member) next.add(key)
    else next.delete(key)
  }
  return state.mode === 'explicit'
    ? { ...state, keys: next }
    : { ...state, excluded: next }
}

function toggled(state: SelectionState, key: string): SelectionState {
  return {
    ...withKeys(state, [key], !isKeySelected(state, key)),
    anchor: key,
  }
}

function rangeToggled(
  state: SelectionState,
  order: readonly string[],
  key: string,
): SelectionState {
  const from = state.anchor === null ? -1 : order.indexOf(state.anchor)
  const to = order.indexOf(key)
  if (from === -1 || to === -1 || isKeySelected(state, key))
    return toggled(state, key)
  const range = order.slice(Math.min(from, to), Math.max(from, to) + 1)
  return { ...withKeys(state, range, true), anchor: key }
}

export function useItemSelection(owner: string) {
  const [state, setState] = useState<SelectionState>(EMPTY)
  useResetOn(owner, () => setState(EMPTY))

  function toggle(kind: string, id: string) {
    setState((prev) => toggled(prev, itemKey(kind, id)))
  }

  function shiftToggle(items: Selectable[], kind: string, id: string) {
    const order = items.map((item) => itemKey(item.kind, item.id))
    setState((prev) => rangeToggled(prev, order, itemKey(kind, id)))
  }

  function selectAll(items: Selectable[]) {
    const keys = new Set(items.map((item) => itemKey(item.kind, item.id)))
    setState(({ anchor }) => ({ mode: 'explicit', keys, anchor }))
  }

  function selectAllInScope() {
    setState(({ anchor }) => ({ mode: 'all', excluded: new Set(), anchor }))
  }

  function clear() {
    setState(EMPTY)
  }

  function clearIf(expected: SelectionState) {
    setState((current) => (current === expected ? EMPTY : current))
  }

  return {
    state,
    toggle,
    shiftToggle,
    selectAll,
    selectAllInScope,
    clear,
    clearIf,
  }
}
