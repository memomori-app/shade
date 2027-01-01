import { Columns3, Rows3 } from 'lucide-react'
import { editorTools as tools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { tableTools as table } from '@memomori-app/shade/markdown/lib/table-tools'

export const insertGroup = [
  tools.link,
  tools.image,
  tools.emoji,
  tools.table,
  tools.wikilink,
  tools.embed,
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
