import { useEffect, useRef, useState } from 'react'
import { EditorView } from '@codemirror/view'
import { EditorState, type Extension } from '@codemirror/state'
import { history } from '@codemirror/commands'
import {
  externalWriteAnnotations,
  freshDocument,
} from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'
import {
  codeThemeCompartment,
  codeThemeExtension,
} from '@memomori-app/shade/markdown/lib/codemirror/code-theme'
import { historyCompartment } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { useColorScheme } from '@memomori-app/shade/core/hooks/use-color-scheme'

function syncEditorDoc(
  view: EditorView,
  doc: string,
  selection?: { anchor: number; head?: number },
) {
  const current = view.state.doc.toString()
  if (current === doc) return
  view.dispatch({
    changes: { from: 0, to: current.length, insert: doc },
    selection,
    annotations: externalWriteAnnotations,
  })
}

function showFreshDoc(view: EditorView, doc: string) {
  syncEditorDoc(view, doc, { anchor: 0 })
  view.dispatch({ effects: historyCompartment.reconfigure([]) })
  view.dispatch({
    effects: [
      historyCompartment.reconfigure(history()),
      EditorView.scrollIntoView(0),
      freshDocument.of(null),
    ],
  })
  view.scrollDOM.scrollTop = 0
  view.scrollDOM.scrollLeft = 0
}

export default function CodeEditor({
  doc,
  fileId,
  extensions,
  viewRef,
  onMount,
  ...props
}: {
  doc?: string
  fileId?: string
  extensions: Extension[]
  viewRef: React.RefObject<EditorView | null>
  onMount?: () => void
} & React.HTMLAttributes<HTMLDivElement>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [initialDoc] = useState(doc ?? '')
  const colorScheme = useColorScheme()

  // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-once
  useEffect(() => {
    if (!containerRef.current) return
    const state = EditorState.create({ doc: initialDoc, extensions })
    const view = new EditorView({ state, parent: containerRef.current })
    viewRef.current = view
    onMount?.()
    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = codeThemeCompartment.get(view.state)
    const next = codeThemeExtension(colorScheme)
    if (!current || current === next) return
    view.dispatch({
      effects: codeThemeCompartment.reconfigure(next),
    })
  }, [colorScheme, viewRef])

  const prevFileIdRef = useRef(fileId)
  const prevDocRef = useRef<string | undefined>(doc)
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const prevId = prevFileIdRef.current
    const prevDoc = prevDocRef.current
    const fileChanged = prevId !== fileId
    prevFileIdRef.current = fileId

    if (fileChanged) {
      prevDocRef.current = doc
      if (!prevId && fileId && prevDoc !== undefined) return
      showFreshDoc(view, doc ?? '')
      return
    }

    if (doc === undefined) return
    prevDocRef.current = doc
    if (prevDoc === undefined) {
      showFreshDoc(view, doc)
      return
    }
    const editorContent = view.state.doc.toString()
    if (editorContent !== prevDoc) return
    if (editorContent === doc) return
    syncEditorDoc(view, doc)
  }, [fileId, doc])

  return <div ref={containerRef} {...props} />
}
