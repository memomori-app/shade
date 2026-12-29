import { Heading, List, Paintbrush } from 'lucide-react'
import { editorTools as tools } from '@memomori-app/shade/markdown/lib/editor-tools'

export const formatTool = (run: () => void) =>
  ({ label: 'Format', Icon: Paintbrush, shortcut: 'format', run }) as const

export const insertGroup = [
  tools.link,
  tools.image,
  tools.emoji,
  tools.table,
  tools.wikilink,
  tools.embed,
]

export const toolbarGroups = [
  [tools.undo, tools.redo],
  [
    tools.bold,
    tools.italic,
    tools.strikethrough,
    tools.highlight,
    tools.inlineCode,
  ],
  [
    {
      label: 'Heading',
      Icon: Heading,
      items: [tools.heading1, tools.heading2, tools.heading3],
    },
    {
      label: 'List',
      Icon: List,
      items: [tools.bulletList, tools.numberedList, tools.taskList],
    },
    tools.quote,
    tools.codeBlock,
    tools.divider,
  ],
  insertGroup,
]
