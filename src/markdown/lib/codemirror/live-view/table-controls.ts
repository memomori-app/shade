import { Minus, Plus, Trash2 } from 'lucide-react'
import { editorBar } from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import {
  deleteTable,
  tableCommands,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  closestAt,
  ROW_CLASS,
  SCROLL_CLASS,
  TABLE_CLASS,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import { tablePlace } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export const tableControls = editorBar({
  label: 'Table',
  find: tablePlace,
  groups: [
    {
      items: [
        {
          label: 'Delete row',
          Icon: Minus,
          run: tableCommands.deleteRow,
          isDisabled: ({ table, top, bottom }) =>
            bottom - top + 1 === table.rows.length,
        },
        () => 'rows',
        { label: 'Add row', Icon: Plus, run: tableCommands.insertRowBelow },
      ],
    },
    {
      items: [
        {
          label: 'Delete column',
          Icon: Minus,
          run: tableCommands.deleteColumn,
          isDisabled: ({ table, left, right }) =>
            right - left + 1 === table.columns,
        },
        () => 'cols',
        {
          label: 'Add column',
          Icon: Plus,
          run: tableCommands.insertColumnRight,
        },
      ],
    },
    { items: [{ label: 'Delete table', Icon: Trash2, run: deleteTable }] },
  ],
  place(view, { table, row }) {
    const line = closestAt(view, table.rows[row]!.from, ROW_CLASS)
    const grid = line?.closest(`.${TABLE_CLASS}`)?.getBoundingClientRect()
    const clip = line?.closest(`.${SCROLL_CLASS}`)?.getBoundingClientRect()
    if (!line || !grid || !clip) return null
    return {
      box: {
        top: grid.top,
        bottom: grid.bottom,
        left: Math.max(grid.left, clip.left),
        right: Math.min(grid.right, clip.right),
      },
      line: line.getBoundingClientRect(),
    }
  },
})
