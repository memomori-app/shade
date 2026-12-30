import AlignCenter from 'lucide-react-native/icons/text-align-center'
import AlignLeft from 'lucide-react-native/icons/text-align-start'
import AlignRight from 'lucide-react-native/icons/text-align-end'
import ArrowDown from 'lucide-react-native/icons/arrow-down'
import ArrowLeft from 'lucide-react-native/icons/arrow-left'
import ArrowRight from 'lucide-react-native/icons/arrow-right'
import ArrowUp from 'lucide-react-native/icons/arrow-up'
import Plus from 'lucide-react-native/icons/plus'
import Trash from 'lucide-react-native/icons/trash-2'
import type { TableCommand } from '@memomori-app/shade/editor-page/protocol'
import type { EditorTool } from '@memomori-app/shade/native/lib/editor-tools'
import type { Icon } from '@memomori-app/shade/native/lib/icon'

export type TableTool = EditorTool & { danger?: boolean }

export type TableToolGroups = readonly (readonly TableTool[])[]

const tool = (
  label: string,
  icon: Icon,
  command: TableCommand,
  danger = false,
): TableTool => ({
  label,
  Icon: icon,
  danger,
  run: (editor) => editor.run(command),
})

export const tableTools = {
  insertRowAbove: tool('Add row above', Plus, 'insertRowAbove'),
  insertRowBelow: tool('Add row below', Plus, 'insertRowBelow'),
  moveRowUp: tool('Move row up', ArrowUp, 'moveRowUp'),
  moveRowDown: tool('Move row down', ArrowDown, 'moveRowDown'),
  deleteRow: tool('Delete row', Trash, 'deleteRow', true),
  insertColumnLeft: tool('Add column left', Plus, 'insertColumnLeft'),
  insertColumnRight: tool('Add column right', Plus, 'insertColumnRight'),
  moveColumnLeft: tool('Move column left', ArrowLeft, 'moveColumnLeft'),
  moveColumnRight: tool('Move column right', ArrowRight, 'moveColumnRight'),
  alignLeft: tool('Align left', AlignLeft, 'alignLeft'),
  alignCenter: tool('Align center', AlignCenter, 'alignCenter'),
  alignRight: tool('Align right', AlignRight, 'alignRight'),
  deleteColumn: tool('Delete column', Trash, 'deleteColumn', true),
} satisfies Record<TableCommand, TableTool>
