import LayoutGrid from 'lucide-react-native/icons/layout-grid'
import List from 'lucide-react-native/icons/list'
import type { FileViewMode } from '@memomori-app/shade/file/state/domain/file-view-mode'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'

export function FileViewModeToggle({
  mode,
  onSelect,
}: {
  mode: FileViewMode
  onSelect: (mode: FileViewMode) => void
}) {
  const next = mode === 'list' ? 'grid' : 'list'
  return (
    <IconButton
      variant="outline"
      label={`Switch to ${next} view`}
      Icon={mode === 'list' ? List : LayoutGrid}
      onPress={() => onSelect(next)}
    />
  )
}
