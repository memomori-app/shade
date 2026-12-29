import type { EditorView } from '@codemirror/view'
import {
  ExternalLink,
  Image,
  Layers2,
  Link,
  type LucideIcon,
} from 'lucide-react'
import {
  around,
  editCommands,
  type EditCommand,
} from '@memomori-app/shade/markdown/lib/codemirror/edit-commands'
import type { ComponentShortcutId } from '@memomori-app/shade/markdown/lib/component-shortcuts'

export type Tool = {
  label: string
  Icon: LucideIcon
  run: (view: EditorView) => void
  shortcut?: ComponentShortcutId
  keys?: string
}

export const editTool = (
  label: string,
  Icon: LucideIcon,
  id: EditCommand,
): Tool => ({ label, Icon, run: editCommands[id], shortcut: id })

export const insertions = {
  link: editTool('Link', ExternalLink, 'link'),
  image: editTool('Image / Video', Image, 'image'),
  wikilink: editTool('Wikilink', Link, 'wikilink'),
  embed: { label: 'Embed', Icon: Layers2, run: around('![[', ']]') },
} satisfies Record<string, Tool>
