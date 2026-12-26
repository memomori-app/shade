import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

const NOW = 1_700_000_000_000

export function fileEntry(
  path: string,
  overrides: Partial<ListEntry> = {},
): ListEntry {
  return {
    kind: 'file',
    id: `file-${path}`,
    path,
    size: 1024,
    deletedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

export function directoryEntryFixture(
  path: string,
  overrides: Partial<ListEntry> = {},
): ListEntry {
  return {
    kind: 'directory',
    id: `dir-${path}`,
    path,
    name: path.split('/').at(-1),
    itemCount: 3,
    deletedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}
