import { useListingPhase } from '@memomori-app/shade/file/hooks/use-listing-phase'

type Lockable = { actions: { key: string; disabled?: boolean }[] }

export function useLiveSelection<Selection extends Lockable>(
  selection: Selection,
  { pending, listing }: { pending: boolean; listing: string },
): { ready: boolean; selection: Selection & Lockable } {
  const ready = useListingPhase(pending, listing) === 'ready'
  if (ready) return { ready, selection }
  const actions = selection.actions.map((action) => ({
    ...action,
    disabled: true,
  }))
  return { ready, selection: { ...selection, actions } }
}
