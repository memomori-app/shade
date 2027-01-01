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
import {
  activeCell,
  selectedBlock,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

export const tableControls = editorBar({
  label: 'Table',
  find(state) {
    const place = activeCell(state)
    const block = selectedBlock(state)
    return place && block && { ...place, ...block }
  },
  build(group) {
    const [deleteRow] = group([
      { label: 'Delete row', Icon: Minus, run: tableCommands.deleteRow },
      'rows',
      { label: 'Add row', Icon: Plus, run: tableCommands.insertRowBelow },
    ]).buttons
    const [deleteColumn] = group([
      { label: 'Delete column', Icon: Minus, run: tableCommands.deleteColumn },
      'cols',
      { label: 'Add column', Icon: Plus, run: tableCommands.insertColumnRight },
    ]).buttons
    group([{ label: 'Delete table', Icon: Trash2, run: deleteTable }])
    return ({ table, top, bottom, left, right }) => {
      deleteRow!.disabled = bottom - top + 1 === table.rows.length
      deleteColumn!.disabled = right - left + 1 === table.columns
    }
  },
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
