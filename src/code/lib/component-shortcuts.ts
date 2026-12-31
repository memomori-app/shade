import { createComponentShortcuts } from '@memomori-app/shade/core/lib/shortcuts'
import { createCmBinding } from '@memomori-app/shade/code/lib/codemirror/create-cm-binding'

export const codeShortcuts = {
  format: {
    keys: ['Shift-Alt-f'],
    label: 'Format the document',
    group: 'Editor',
    typing: true,
  },
} as const

export const codeBinding = createCmBinding(
  createComponentShortcuts(codeShortcuts),
)
