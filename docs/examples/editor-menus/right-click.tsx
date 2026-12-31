import { useRef } from 'react'
import { Columns3, Rows3 } from 'lucide-react'
import type { EditorView } from '@codemirror/view'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'

import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { tableTools } from '@memomori-app/shade/markdown/lib/table-tools'

const note = `Right-click here, or in the table.

| Plant | Water   |
| ----- | ------- |
| Fern  | 2 days  |
`

const groups = [[editorTools.link, editorTools.emoji, editorTools.table]]

const tableMenus = [
  {
    label: 'Row',
    Icon: Rows3,
    groups: [[tableTools.insertRowBelow, tableTools.deleteRow]],
  },
  {
    label: 'Column',
    Icon: Columns3,
    groups: [[tableTools.insertColumnRight, tableTools.deleteColumn]],
  },
]

export default function NoteWithMenu() {
  const viewRef = useRef<EditorView>(null)

  return (
    <EditorContextMenu
      viewRef={viewRef}
      groups={groups}
      tableMenus={tableMenus}
    >
      <MarkdownEditor
        doc={note}
        label="Note"
        viewRef={viewRef}
        className="h-full py-4"
      />
    </EditorContextMenu>
  )
}
