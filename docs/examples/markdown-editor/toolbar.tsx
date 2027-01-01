import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import { List } from 'lucide-react'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'

import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'

const groups = [
  [editorTools.undo, editorTools.redo],
  [
    editorTools.bold,
    editorTools.italic,
    {
      label: 'List',
      Icon: List,
      items: [editorTools.bulletList, editorTools.taskList],
    },
  ],
]

export default function NoteWithToolbar() {
  const viewRef = useRef<EditorView>(null)

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex min-h-full flex-col">
        <div className="flex-1">
          <MarkdownEditor
            doc="Select some words, then press Bold."
            label="Note"
            viewRef={viewRef}
            grow
            className="pt-4"
          />
        </div>
        <EditorToolbar label="Formatting" viewRef={viewRef} groups={groups} />
      </div>
    </div>
  )
}
