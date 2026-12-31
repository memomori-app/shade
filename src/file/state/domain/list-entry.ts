import type { ReactNode } from 'react'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import {
  formatItemCount,
  formatSize,
} from '@memomori-app/shade/core/utils/format'

export type ListEntry = {
  kind: string
  id: string
  path: string
  name?: string
  size?: number
  itemCount?: number
  createdAt?: number
  updatedAt: number
  deletedAt?: number | null
}

export type DirectoryOf<Entry extends ListEntry> = Entry & { kind: 'directory' }

export function isDirectoryEntry<Entry extends ListEntry>(
  entry: Entry,
): entry is DirectoryOf<Entry> {
  return entry.kind === 'directory'
}

export function itemKey(kind: string, id: string): string {
  return `${kind}:${id}`
}

export function entryKey(entry: Pick<ListEntry, 'kind' | 'id'>): string {
  return itemKey(entry.kind, entry.id)
}

export function entryName(entry: ListEntry): string {
  return entry.name ?? entry.path
}

export function entryLabel(entry: ListEntry, renamed?: string): string {
  if (renamed !== undefined) return renamed
  const name = entryName(entry)
  return isDirectoryEntry(entry) ? name : getBaseName(name)
}

export function entryMeta(entry: ListEntry): string {
  if (isDirectoryEntry(entry)) {
    if (entry.itemCount !== undefined) return formatItemCount(entry.itemCount)
    if (!entry.deletedAt) return ''
  }
  return entry.size === undefined ? '' : formatSize(entry.size)
}

export type SelectionAction = {
  disabled?: boolean
  key: string
  label: string
  icon: ReactNode
  onClick: () => void
  pending?: boolean
  danger?: boolean
}

export function runnableAction(
  actions: readonly (SelectionAction | MenuAction)[],
  key: string,
): (() => void) | undefined {
  const action = actions.find((candidate) => candidate.key === key)
  return action && !action.disabled && !action.pending
    ? action.onClick
    : undefined
}

export function withSeparatorBefore(actions: MenuAction[]): MenuAction[] {
  return actions.map((action, index) =>
    index === 0 ? { ...action, separatorBefore: true } : action,
  )
}
