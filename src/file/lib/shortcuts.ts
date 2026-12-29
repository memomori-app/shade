import {
  createComponentShortcuts,
  type Shortcut,
} from '@memomori-app/shade/core/lib/shortcuts'
import { createPageShortcut } from '@memomori-app/shade/core/hooks/use-page-shortcut'

export const fileShortcuts = {
  previousFile: { keys: ['ArrowUp'], label: 'Previous file', group: 'Files' },
  nextFile: { keys: ['ArrowDown'], label: 'Next file', group: 'Files' },
  previousGridFile: {
    keys: ['ArrowLeft'],
    label: 'Previous file in the grid',
    group: 'Files',
  },
  nextGridFile: {
    keys: ['ArrowRight'],
    label: 'Next file in the grid',
    group: 'Files',
  },
  firstFile: { keys: ['Home'], label: 'First file', group: 'Files' },
  lastFile: { keys: ['End'], label: 'Last file', group: 'Files' },
  open: { keys: ['Enter'], label: 'Open', group: 'Files' },
  toggleSelect: {
    keys: ['x'],
    label: 'Select or deselect',
    group: 'Files',
  },
  selectAll: { keys: ['Mod-a'], label: 'Select all', group: 'Files' },
  rename: { keys: ['F2'], label: 'Rename', group: 'Files' },
  move: { keys: ['m'], label: 'Move', group: 'Files' },
  delete: { keys: ['Delete', 'Backspace'], label: 'Delete', group: 'Files' },
  dismiss: {
    keys: ['Escape'],
    label: 'Clear the selection or close the preview',
    group: 'Files',
  },
} as const satisfies Record<string, Shortcut<'Files'>>

export const { matchesShortcut } = createComponentShortcuts({
  groups: ['Files'],
  shortcuts: fileShortcuts,
})

export const usePageShortcut = createPageShortcut(matchesShortcut)
