import { createStore, type Store } from '@tanstack/store'

export const ROOT_ID = 'root'

type Selected = { id: string; path: string }
type Creating = { parentId: string | null; parentPath: string | null }

type TreeState = {
  expanded: Set<string>
  selected: Selected | null
  creating: Creating | null
  initialFocusId: string | null
}

export type Focus = {
  id: string
  path: string
  ancestorIds: string[]
}

type TreeActions = {
  toggleExpand: (id: string) => void
  select: (selected: Selected) => void
  startCreating: () => void
  cancelCreating: () => void
  finishCreating: (created: Selected) => void
}

export type TreeStore = Store<TreeState, TreeActions>

function initialState(focus: Focus | null): TreeState {
  return focus
    ? {
        expanded: new Set(focus.ancestorIds),
        selected: { id: focus.id, path: focus.path },
        creating: null,
        initialFocusId: focus.id,
      }
    : {
        expanded: new Set(),
        selected: null,
        creating: null,
        initialFocusId: null,
      }
}

export function createTreeStore(focus: Focus | null): TreeStore {
  return createStore(initialState(focus), ({ setState, get }) => ({
    toggleExpand: (id) => {
      setState((state) => {
        const expanded = new Set(state.expanded)
        if (expanded.has(id)) expanded.delete(id)
        else expanded.add(id)
        return { ...state, expanded }
      })
    },
    select: (selected) => {
      if (get().selected?.id === selected.id) return
      setState((state) => ({ ...state, selected }))
    },
    startCreating: () => {
      setState((state) => {
        const selected = state.selected
        const isRoot = !selected || selected.id === ROOT_ID
        const parentId = isRoot ? null : selected.id
        const parentPath = isRoot ? null : selected.path
        let expanded = state.expanded
        if (parentId !== null && !expanded.has(parentId)) {
          expanded = new Set(expanded).add(parentId)
        }
        return { ...state, expanded, creating: { parentId, parentPath } }
      })
    },
    cancelCreating: () => {
      if (get().creating === null) return
      setState((state) => ({ ...state, creating: null }))
    },
    finishCreating: (created) => {
      setState((state) => ({ ...state, selected: created, creating: null }))
    },
  }))
}
