import { useRef } from 'react'
import type { EditorView } from '@codemirror/view'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const note = `---
tags: [garden]
---

# Watering plan

- [x] Fill the can
- [ ] Water the fern
`

const extensions = createExtensions({
  ...defaultEditorPreferences,
  lineNumber: true,
  gutter: true,
  vimMode: false,
})

export default function PlainNote() {
  const viewRef = useRef<EditorView>(null)

  return (
    <CodeEditor
      doc={note}
      viewRef={viewRef}
      extensions={extensions}
      className="h-full pt-4"
    />
  )
}
