import type { RefObject } from 'react'
import type { EditorView } from '@codemirror/view'
import { EmojiPicker } from '@memomori-app/shade/core/components/molecules/emoji-picker'
import { TableSizePicker } from '@memomori-app/shade/core/components/molecules/table-size-picker'
import {
  insertInline,
  insertTable,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import type { PickerTool } from '@memomori-app/shade/markdown/lib/editor-tools'

export type OpenPicker = { kind: PickerTool['picker']; x: number; y: number }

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
      <EmojiPicker
        position={picker}
        side={side}
        onSelect={(emoji) => {
          if (viewRef.current) insertInline(viewRef.current, emoji, '')
        }}
        onClose={onClose}
      />
    )
  return (
    <TableSizePicker
      position={picker}
      side={side}
      onSelect={(rows, cols) => {
        if (viewRef.current) insertTable(viewRef.current, rows, cols)
      }}
      onClose={onClose}
    />
  )
}
