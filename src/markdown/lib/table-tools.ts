import { createElement, type RefObject } from 'react'
import type { EditorView } from '@codemirror/view'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Plus,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import {
  joinMenuGroups,
  type MenuAction,
} from '@memomori-app/shade/core/lib/menu-action'
import type { Tool } from '@memomori-app/shade/markdown/lib/editor-tools'
import { tableCommands } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'

export type TableTool = Tool & { danger?: boolean }

export type TableToolGroups = readonly (readonly TableTool[])[]

export type TableToolMenu = {
  label: string
  Icon: LucideIcon
  groups: TableToolGroups
}

const tool = (
  label: string,
  Icon: LucideIcon,
  id: keyof typeof tableCommands,
  danger = false,
): TableTool => ({ label, Icon, run: tableCommands[id], danger })

export const tableTools = {
  insertRowAbove: tool('Add row above', Plus, 'insertRowAbove'),
  insertRowBelow: tool('Add row below', Plus, 'insertRowBelow'),
  moveRowUp: tool('Move row up', ArrowUp, 'moveRowUp'),
  moveRowDown: tool('Move row down', ArrowDown, 'moveRowDown'),
  deleteRow: tool('Delete row', Trash2, 'deleteRow', true),
  insertColumnLeft: tool('Add column left', Plus, 'insertColumnLeft'),
  insertColumnRight: tool('Add column right', Plus, 'insertColumnRight'),
  moveColumnLeft: tool('Move column left', ArrowLeft, 'moveColumnLeft'),
  moveColumnRight: tool('Move column right', ArrowRight, 'moveColumnRight'),
  alignLeft: tool('Align left', AlignLeft, 'alignLeft'),
  alignCenter: tool('Align center', AlignCenter, 'alignCenter'),
  alignRight: tool('Align right', AlignRight, 'alignRight'),
  deleteColumn: tool('Delete column', Trash2, 'deleteColumn', true),
}

export const toolActions = (
  groups: TableToolGroups,
  iconSize: number,
  viewRef: RefObject<EditorView | null>,
) =>
  joinMenuGroups(
    ...groups.map((tools) =>
      tools.map(
        ({ label, Icon, danger, run }): MenuAction => ({
          key: label,
          label,
          icon: createElement(Icon, { size: iconSize }),
          danger,
          onClick: () => {
            if (viewRef.current) run(viewRef.current)
          },
        }),
      ),
    ),
  )
