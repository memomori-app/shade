import type { LucideIcon } from 'lucide-react'
import type { TextChange } from '@memomori-app/shade/file/lib/csv/edits'

export type CellCommand =
  | 'insertRowAbove'
  | 'insertRowBelow'
  | 'moveRowUp'
  | 'moveRowDown'
  | 'deleteRow'
  | 'insertColumnLeft'
  | 'insertColumnRight'
  | 'moveColumnLeft'
  | 'moveColumnRight'
  | 'deleteColumn'

export type CellTool = {
  label: string
  Icon: LucideIcon
  command: CellCommand
  danger?: boolean
}

export type CellToolMenu = {
  label: string
  Icon: LucideIcon
  groups: readonly (readonly CellTool[])[]
}

export type CsvEditor = {
  write: (
    base: string,
    changes: readonly TextChange[],
    options?: { typing?: boolean; newStep?: boolean },
  ) => string
  undo: () => string | undefined
  redo: () => string | undefined
  matchesShortcut: (event: KeyboardEvent, id: 'undo' | 'redo') => boolean
  menus: readonly CellToolMenu[]
}
