import { Columns3, Heading, List, Paintbrush, Rows3 } from 'lucide-react'
import { editorTools as tools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { tableTools as table } from '@memomori-app/shade/markdown/lib/table-tools'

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

export const dockedGroups = [
  [
    tools.undo,
    tools.bold,
    tools.heading,
    tools.bulletList,
    tools.taskList,
    tools.indent,
    tools.link,
    tools.image,
  ],
]

export const tableMenus = [
  {
    label: 'Row',
    Icon: Rows3,
    groups: [
      [table.insertRowAbove, table.insertRowBelow],
      [table.moveRowUp, table.moveRowDown],
      [table.deleteRow],
    ],
  },
  {
    label: 'Column',
    Icon: Columns3,
    groups: [
      [table.insertColumnLeft, table.insertColumnRight],
      [table.moveColumnLeft, table.moveColumnRight],
      [table.alignLeft, table.alignCenter, table.alignRight],
      [table.deleteColumn],
    ],
  },
]
