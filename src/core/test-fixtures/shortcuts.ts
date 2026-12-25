import { createShortcuts } from '@memomori-app/shade/core/lib/shortcuts'

export const sampleShortcuts = createShortcuts({
  groups: ['General', 'Files', 'Editor'],
  shortcuts: {
    search: {
      keys: ['Mod-p'],
      label: 'Search',
      group: 'General',
      typing: true,
    },
    help: { keys: ['?'], label: 'Show shortcuts', group: 'General' },
    selectAll: { keys: ['Mod-a'], label: 'Select all', group: 'Files' },
    dismiss: { keys: ['Escape'], label: 'Clear the selection', group: 'Files' },
    delete: { keys: ['Delete', 'Backspace'], label: 'Delete', group: 'Files' },
    newNote: { keys: ['n'], label: 'New note', group: 'Files' },
    upload: { keys: ['u'], label: 'Upload a file', group: 'Files' },
    save: { keys: ['Mod-s'], label: 'Save', group: 'Editor', unlisted: true },
    zen: { keys: ['Mod-.'], label: 'Zen mode', group: 'Editor', typing: true },
  },
})

export type SampleShortcut = keyof typeof sampleShortcuts.shortcuts
