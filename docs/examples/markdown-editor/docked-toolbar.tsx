import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import { Lock } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'
import { useEditorFocused } from '@memomori-app/shade/markdown/hooks/use-editor-focused'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'

const groups = [
  [
    editorTools.undo,
    editorTools.bold,
    editorTools.heading,
    editorTools.bulletList,
    editorTools.taskList,
    editorTools.indent,
  ],
]

export default function NoteWithDockedToolbar() {
  const viewRef = useRef<EditorView>(null)
  const focused = useEditorFocused(viewRef)

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex min-h-full flex-col">
        <div className="flex-1">
          <MarkdownEditor
            doc="Click here to write."
            label="Note"
            viewRef={viewRef}
            grow
            className="pt-4"
          />
        </div>
        {focused && (
          <EditorToolbar
            label="Formatting"
            viewRef={viewRef}
            groups={groups}
            docked
            end={
              <IconButton label="Lock editing">
                <Lock />
              </IconButton>
            }
          />
        )}
      </div>
    </div>
  )
}
