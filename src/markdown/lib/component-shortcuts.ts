import { createShortcuts } from '@memomori-app/shade/core/lib/shortcuts'
import { createCmBinding } from '@memomori-app/shade/markdown/lib/codemirror/create-cm-binding'

export const componentShortcuts = {
  format: {
    keys: ['Shift-Alt-f'],
    label: 'Format the document',
    group: 'Editor',
    typing: true,
  },
} as const

export const cmBinding = createCmBinding(
  createShortcuts({
    groups: ['Editor'],
    shortcuts: componentShortcuts,
  }),
)
