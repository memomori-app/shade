import type { RefObject } from 'react'
import type { TableAxis } from '@memomori-app/shade/editor-page/protocol'
import { ActionSheet } from '@memomori-app/shade/native/components/molecules/action-menu'
import type { MarkdownEditorHandle } from '@memomori-app/shade/native/components/organisms/markdown-editor'
import type { TableToolGroups } from '@memomori-app/shade/native/lib/table-tools'

export function TableMenu({
  axis,
  editorRef,
  row,
  column,
  rowTitle,
  columnTitle,
  onClose,
}: {
  axis: TableAxis | null
  editorRef: RefObject<MarkdownEditorHandle | null>
  row: TableToolGroups
  column: TableToolGroups
  rowTitle: string
  columnTitle: string
  onClose: () => void
}) {
  const onColumn = axis === 'column'
  return (
    <ActionSheet
      open={axis !== null}
      title={onColumn ? columnTitle : rowTitle}
      actions={(onColumn ? column : row).flatMap((tools, group) =>
        tools.map(({ label, Icon, danger, run }, index) => ({
          key: label,
          label,
          Icon,
          danger,
          separatorBefore: group > 0 && index === 0,
          onPress: () => {
            const editor = editorRef.current
            if (!editor) return
            run(editor)
            editor.focus()
          },
        })),
      )}
      onClose={onClose}
    />
  )
}
