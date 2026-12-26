import { LayoutGrid, List, type LucideIcon } from 'lucide-react'

export const FILE_VIEW_MODES = ['list', 'grid'] as const

export type FileViewMode = (typeof FILE_VIEW_MODES)[number]

export const FILE_VIEW_MODE_OPTIONS: Record<
  FileViewMode,
  { label: string; icon: LucideIcon }
> = {
  list: { label: 'List view', icon: List },
  grid: { label: 'Grid view', icon: LayoutGrid },
}

export function nextFileViewMode(mode: FileViewMode): FileViewMode {
  const index = FILE_VIEW_MODES.indexOf(mode)
  return FILE_VIEW_MODES[(index + 1) % FILE_VIEW_MODES.length]
}
