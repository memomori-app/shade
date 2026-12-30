import { useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Columns3,
  Plus,
  Rows3,
  Trash2,
} from 'lucide-react'
import { createShortcuts } from '@memomori-app/shade/core/lib/shortcuts'
import { changeText } from '@memomori-app/shade/file/lib/csv/edits'
import type {
  CellToolMenu,
  CsvEditor,
} from '@memomori-app/shade/file/lib/csv/editor'

const { matchesShortcut } = createShortcuts({
  groups: ['Editing'],
  shortcuts: {
    undo: { keys: ['Mod-z'], label: 'Undo', group: 'Editing' },
    redo: { keys: ['Mod-Shift-z'], label: 'Redo', group: 'Editing' },
  },
})

const menus: readonly CellToolMenu[] = [
  {
    label: 'Row',
    Icon: Rows3,
    groups: [
      [
        { label: 'Add row above', Icon: Plus, command: 'insertRowAbove' },
        { label: 'Add row below', Icon: Plus, command: 'insertRowBelow' },
      ],
      [
        { label: 'Move row up', Icon: ArrowUp, command: 'moveRowUp' },
        { label: 'Move row down', Icon: ArrowDown, command: 'moveRowDown' },
      ],
      [
        {
          label: 'Delete row',
          Icon: Trash2,
          command: 'deleteRow',
          danger: true,
        },
      ],
    ],
  },
  {
    label: 'Column',
    Icon: Columns3,
    groups: [
      [
        { label: 'Add column left', Icon: Plus, command: 'insertColumnLeft' },
        { label: 'Add column right', Icon: Plus, command: 'insertColumnRight' },
      ],
      [
        {
          label: 'Move column left',
          Icon: ArrowLeft,
          command: 'moveColumnLeft',
        },
        {
          label: 'Move column right',
          Icon: ArrowRight,
          command: 'moveColumnRight',
        },
      ],
      [
        {
          label: 'Delete column',
          Icon: Trash2,
          command: 'deleteColumn',
          danger: true,
        },
      ],
    ],
  },
]

export function useTextEditor(initial: string) {
  const [text, setText] = useState(initial)
  const steps = useRef({ done: [initial], undone: [] as string[] })

  const editor = useMemo((): CsvEditor => {
    const step = (from: 'done' | 'undone', to: 'done' | 'undone') => {
      const stacks = steps.current
      if (stacks[from].length <= (from === 'done' ? 1 : 0)) return undefined
      stacks[to].push(stacks[from].pop()!)
      const next = stacks.done.at(-1)!
      setText(next)
      return next
    }
    return {
      write: (base, changes, { newStep = true } = {}) => {
        const next = changeText(base, changes)
        const { done } = steps.current
        if (!newStep) done.pop()
        done.push(next)
        steps.current.undone = []
        setText(next)
        return next
      },
      undo: () => step('done', 'undone'),
      redo: () => step('undone', 'done'),
      matchesShortcut,
      menus,
    }
  }, [])

  return { text, editor, setText }
}
