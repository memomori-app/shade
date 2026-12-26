import { useListingPhase } from '@memomori-app/shade/file/hooks/use-listing-phase'
import type { ListingSelection } from '@memomori-app/shade/file/state/domain/listing'

function lockSelection(selection: ListingSelection): ListingSelection {
  return {
    ...selection,
    actions: selection.actions.map((action) => ({ ...action, disabled: true })),
  }
}

export function useLiveSelection(
  selection: ListingSelection,
  { pending, listing }: { pending: boolean; listing: string },
): { ready: boolean; selection: ListingSelection } {
  const ready = useListingPhase(pending, listing) === 'ready'
  return { ready, selection: ready ? selection : lockSelection(selection) }
}
