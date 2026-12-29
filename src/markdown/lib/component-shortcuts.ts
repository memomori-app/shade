import { createComponentShortcuts } from '@memomori-app/shade/core/lib/shortcuts'
import { createCmBinding } from '@memomori-app/shade/markdown/lib/codemirror/create-cm-binding'

export const componentShortcuts = {
  format: {
    keys: ['Shift-Alt-f'],
    label: 'Format the document',
    group: 'Editor',
    typing: true,
  },
  bold: { keys: ['Mod-b'], label: 'Bold', group: 'Editor', typing: true },
  italic: { keys: ['Mod-i'], label: 'Italic', group: 'Editor', typing: true },
  strikethrough: {
    keys: ['Mod-Shift-x'],
    label: 'Strikethrough',
    group: 'Editor',
    typing: true,
  },
  highlight: {
    keys: ['Mod-Shift-h'],
    label: 'Highlight',
    group: 'Editor',
    typing: true,
  },
  inlineCode: {
    keys: ['Mod-Shift-c'],
    label: 'Inline code',
    group: 'Editor',
    typing: true,
  },
  heading1: {
    keys: ['Mod-Alt-1'],
    label: 'Heading 1',
    group: 'Editor',
    typing: true,
  },
  heading2: {
    keys: ['Mod-Alt-2'],
    label: 'Heading 2',
    group: 'Editor',
    typing: true,
  },
  heading3: {
    keys: ['Mod-Alt-3'],
    label: 'Heading 3',
    group: 'Editor',
    typing: true,
  },
  numberedList: {
    keys: ['Mod-Shift-7'],
    label: 'Numbered list',
    group: 'Editor',
    typing: true,
  },
  bulletList: {
    keys: ['Mod-Shift-8'],
    label: 'Bullet list',
    group: 'Editor',
    typing: true,
  },
  taskList: {
    keys: ['Mod-Shift-9'],
    label: 'Task list',
    group: 'Editor',
    typing: true,
  },
  quote: { keys: ['Mod->'], label: 'Quote', group: 'Editor', typing: true },
  codeBlock: {
    keys: ['Mod-Shift-e'],
    label: 'Code block',
    group: 'Editor',
    typing: true,
  },
  divider: { keys: [], label: 'Divider', group: 'Editor', typing: true },
  link: {
    keys: ['Mod-k'],
    label: 'Insert a link',
    group: 'Editor',
    typing: true,
  },
  image: {
    keys: [],
    label: 'Insert an image or video',
    group: 'Editor',
    typing: true,
  },
  wikilink: {
    keys: [],
    label: 'Insert a wikilink',
    group: 'Editor',
    typing: true,
  },
} as const

export type ComponentShortcutId = keyof typeof componentShortcuts

const registry = createComponentShortcuts({
  groups: ['Editor'],
  shortcuts: componentShortcuts,
})

export const { shortcutBinding } = registry

export const cmBinding = createCmBinding(registry)
