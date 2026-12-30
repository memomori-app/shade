import type { ReactNode } from 'react'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export type EntryRenderers<Entry extends ListEntry> = {
  renderIcon?: (entry: Entry, size: number) => ReactNode
  renderMark?: (entry: Entry) => ReactNode
}

export type EntryItemProps<Entry extends ListEntry> = EntryRenderers<Entry> & {
  entry: Entry
  name: string
  selected: boolean
  selecting: boolean
  onPress: (entry: Entry) => void
  onLongPress?: (entry: Entry) => void
  onOpenMenu?: (entry: Entry) => void
}
