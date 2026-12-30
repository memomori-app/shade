import type { ReactNode } from 'react'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import {
  entryName,
  isDirectoryEntry,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

export type EntryRenderers<Entry extends ListEntry> = {
  renderIcon?: (entry: Entry, size: number) => ReactNode
  renderMark?: (entry: Entry) => ReactNode
}

export type EntryItemProps<Entry extends ListEntry> = EntryRenderers<Entry> & {
  entry: Entry
  name?: string
  selected: boolean
  selecting: boolean
  onPress: (entry: Entry) => void
  onLongPress?: (entry: Entry) => void
  onOpenMenu?: (entry: Entry) => void
}

export function displayName(entry: ListEntry): string {
  const name = entryName(entry)
  return isDirectoryEntry(entry) ? name : getBaseName(name)
}
