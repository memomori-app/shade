import { useEffect, useMemo, useRef } from 'react'
import { javascript } from '@codemirror/lang-javascript'
import { EditorView } from '@codemirror/view'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import {
  autoCloseTagExtension,
  createBaseExtensions,
} from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { CODE_CLASS } from './code.tsx'

export default function LiveEditor({
  source,
  onChange,
}: {
  source: string
  onChange: (source: string) => void
}) {
  const viewRef = useRef<EditorView>(null)
  const latest = useLatest(onChange)
  const extensions = useMemo(
    () => [
      ...createBaseExtensions(defaultEditorPreferences, { grow: true }),
      autoCloseTagExtension(),
      javascript({ jsx: true, typescript: true }),
      EditorView.contentAttributes.of({ 'aria-label': 'Example code' }),
      EditorView.theme({ '.cm-scroller': { lineHeight: '1.6' } }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) latest.current(update.state.doc.toString())
      }),
    ],
    [latest],
  )

  useEffect(() => viewRef.current?.focus(), [])

  return (
    <CodeEditor
      doc={source}
      viewRef={viewRef}
      extensions={extensions}
      className={`${CODE_CLASS} py-4 [&_.cm-line]:px-0!`}
    />
  )
}
