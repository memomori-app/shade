import { useEffect, useRef, useState } from 'react'
import { EditorState, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { history } from '@codemirror/commands'
import {
  createEditorSetup,
  fileEffects,
  historyCompartment,
  languageCompartment,
  settingEffects,
  type EditorSettings,
} from '@memomori-app/shade/code/lib/codemirror/editor-setup'
import { loadLanguage } from '@memomori-app/shade/code/lib/codemirror/languages'
import {
  externalWriteAnnotations,
  freshDocument,
} from '@memomori-app/shade/code/lib/codemirror/sync-annotation'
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

export type CodeEditorProps = EditorSettings & {
  doc?: string
  fileId?: string
  fileName?: string
  label?: string
  paddingBottom?: string
  language?: Extension
  extensions?: Extension
  viewRef?: React.RefObject<EditorView | null>
  onMount?: (view: EditorView) => void
  className?: string
  style?: React.CSSProperties
}

export function CodeEditor({
  doc,
  fileId,
  fileName,
  label,
  readOnly = false,
  lineNumbers = 'off',
  folding = false,
  lineWrapping = false,
  closeBrackets = true,
  grow = false,
  compact = false,
  paddingBottom,
  language,
  extensions,
  viewRef: givenViewRef,
  onMount,
  className,
  style,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const ownViewRef = useRef<EditorView | null>(null)
  const viewRef = givenViewRef ?? ownViewRef
  const [initialDoc] = useState(doc ?? '')
  const colorScheme = useColorScheme()
  const appearance = {
    readOnly,
    lineNumbers,
    folding,
    lineWrapping,
    closeBrackets,
    grow,
    compact,
    colorScheme,
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-once
  useEffect(() => {
    if (!containerRef.current) return
    const view = new EditorView({
      state: EditorState.create({
        doc: initialDoc,
        extensions: createEditorSetup(appearance, {
          fileName,
          label,
          paddingBottom,
          language,
          extensions,
        }),
      }),
      parent: containerRef.current,
    })
    viewRef.current = view
    onMount?.(view)
    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const effects = [
      ...settingEffects(view.state, appearance),
      ...fileEffects(view.state, { fileName, label }),
    ]
    if (effects.length > 0) view.dispatch({ effects })
  }, [...Object.values(appearance), fileName, label, viewRef])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    let current = true
    const use = (next: Extension) => {
      if (current && languageCompartment.get(view.state) !== next)
        view.dispatch({ effects: languageCompartment.reconfigure(next) })
    }
    if (language) use(language)
    else void loadLanguage(fileName).then(use)
    return () => {
      current = false
    }
  }, [fileName, language, viewRef])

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

  return <div ref={containerRef} className={className} style={style} />
}
