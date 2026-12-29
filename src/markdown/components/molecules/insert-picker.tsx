import type { RefObject } from 'react'
import type { EditorView } from '@codemirror/view'
import { EmojiPickerPanel } from '@memomori-app/shade/core/components/molecules/emoji-picker-panel'
import { TablePickerPanel } from '@memomori-app/shade/core/components/molecules/table-picker-panel'
import {
  insertBlock,
  insertInline,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'

import type { PickerTool } from '@memomori-app/shade/markdown/lib/editor-tools'

export type OpenPicker = { kind: PickerTool['picker']; x: number; y: number }

function generateTable(rows: number, cols: number) {
  const header =
    '| ' +
    Array.from({ length: cols }, (_, i) => `Column ${i + 1}`).join(' | ') +
    ' |'
  const separator =
    '| ' + Array.from({ length: cols }, () => '--------').join(' | ') + ' |'
  const dataRow =
    '| ' + Array.from({ length: cols }, () => 'Cell').join('     | ') + '     |'
  const dataRows = Array.from({ length: rows - 1 }, () => dataRow).join('\n')
  return dataRows
    ? `${header}\n${separator}\n${dataRows}`
    : `${header}\n${separator}`
}

export function InsertPicker({
  picker,
  viewRef,
  side,
  onClose,
}: {
  picker: OpenPicker | null
  viewRef: RefObject<EditorView | null>
  side?: 'top' | 'bottom'
  onClose: () => void
}) {
  if (!picker) return null
  if (picker.kind === 'emoji')
    return (
      <EmojiPickerPanel
        position={picker}
        side={side}
        onSelect={(emoji) => {
          if (viewRef.current) insertInline(viewRef.current, emoji, '')
        }}
        onClose={onClose}
      />
    )
  return (
    <TablePickerPanel
      position={picker}
      side={side}
      onSelect={(rows, cols) => {
        if (viewRef.current)
          insertBlock(viewRef.current, generateTable(rows, cols))
      }}
      onClose={onClose}
    />
  )
}
