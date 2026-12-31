import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import { List } from 'lucide-react'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const extensions = createExtensions(defaultEditorPreferences, { grow: true })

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
          <CodeEditor
            doc="Select some words, then press Bold."
            viewRef={viewRef}
            extensions={extensions}
            className="pt-4"
          />
        </div>
        <EditorToolbar label="Formatting" viewRef={viewRef} groups={groups} />
      </div>
    </div>
  )
}
