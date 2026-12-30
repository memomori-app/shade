import { useMemo } from 'react'
import {
  isKeySelected,
  useItemSelection,
} from '@memomori-app/shade/file/hooks/use-item-selection'
import { useListingPhase } from '@memomori-app/shade/file/hooks/use-listing-phase'
import { usePageShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

export function useListingSelection<Entry extends ListEntry>({
  entries,
  scopeKey,
  isPending,
  isPlaceholder,
  scopeTotal,
  hasNextPage = false,
  takesKeys = true,
}: {
  entries: Entry[]
  scopeKey: string
  isPending: boolean
  isPlaceholder: boolean
  scopeTotal?: number
  hasNextPage?: boolean
  takesKeys?: boolean
}) {
  const {
    state,
    toggle,
    shiftToggle,
    selectAll,
    selectAllInScope,
    clear,
    clearIf,
  } = useItemSelection(scopeKey)
  const entryKeys = useMemo(() => entries.map(entryKey), [entries])
  const phase = useListingPhase(isPending || isPlaceholder, scopeKey)

  const selected = useMemo(() => {
    if (state.mode === 'all') {
      return new Set(entryKeys.filter((key) => isKeySelected(state, key)))
    }
    if (isPending) return new Set(state.keys)
    const listed = new Set(entryKeys)
    return new Set([...state.keys].filter((key) => listed.has(key)))
  }, [isPending, state, entryKeys])

  const scoped = state.mode === 'all'
  const scopeSelectable = scopeTotal !== undefined && hasNextPage
  const count =
    scoped && scopeTotal !== undefined
      ? Math.max(0, scopeTotal - state.excluded.size)
      : selected.size
  const allSelected =
    scoped || (entries.length > 0 && selected.size === entries.length)
  if (scoped && !isPlaceholder && count === 0) clear()

  function toggleSelectAll() {
    if (phase !== 'ready') return
    if (allSelected) clear()
    else if (scopeSelectable) selectAllInScope()
    else selectAll(entries)
  }

  usePageShortcut('selectAll', takesKeys ? toggleSelectAll : undefined)

  return {
    state,
    selected,
    scoped,
    count,
    allSelected,
    toggleSelectAll,
    toggleEntry: (entry: Entry) => toggle(entry.kind, entry.id),
    shiftToggleEntry: (entry: Entry) =>
      shiftToggle(entries, entry.kind, entry.id),
    selectAll,
    clear,
    clearIf,
  }
}
