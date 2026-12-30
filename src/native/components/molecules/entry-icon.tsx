import Folder from 'lucide-react-native/icons/folder'
import { getExtension } from '@memomori-app/shade/core/utils/path'
import {
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { FileIcon } from '@memomori-app/shade/native/components/atoms/file-icon'
import type { EntryRenderers } from '@memomori-app/shade/native/lib/entry'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function EntryIcon<Entry extends ListEntry>({
  entry,
  size = 20,
  renderIcon,
}: Pick<EntryRenderers<Entry>, 'renderIcon'> & {
  entry: Entry
  size?: number
}) {
  const { colors } = useTheme()
  return (
    renderIcon?.(entry, size) ??
    (isDirectoryEntry(entry) ? (
      <Folder size={size} color={colors.faint} />
    ) : (
      <FileIcon extension={getExtension(entryName(entry))} size={size} />
    ))
  )
}
