import { useEntrySelection } from '@memomori-app/shade/file/hooks/use-entry-selection'
import { usePageShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export function useListingSelection<Entry extends ListEntry>(
  options: Parameters<typeof useEntrySelection<Entry>>[0],
) {
  const selection = useEntrySelection(options)
  usePageShortcut('selectAll', selection.toggleSelectAll)
  return selection
}
