import { useEffect, useRef, useState } from 'react'
import { Compartment } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'
import { send } from '@memomori-app/shade/editor-page/bridge'
import type {
  EditorCommand,
  PageSettings,
  ToPage,
} from '@memomori-app/shade/editor-page/protocol'
import {
  forgetImages,
  linkHref,
  render,
  settleImage,
} from '@memomori-app/shade/editor-page/render'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import {
  createExtensions,
  createReadOnlyReconfigureEffects,
  labelEditor,
} from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import {
  editorSyncAnnotation,
  externalWriteAnnotations,
} from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const CHANGE_DELAY_MS = 200

const { setThemePreference } = createThemes({
  themes: [lightTheme, darkTheme],
  storageKey: 'shade-editor-theme',
})

const commands = editorTools satisfies Record<
  EditorCommand,
  { run: (view: EditorView) => void }
>

const live = liveView({
  draw: drawHtml(render),
  openLink: async (source) =>
    send({ type: 'link', source, href: await linkHref(source) }),
  openProperty: (path, value) => send({ type: 'property', path, value }),
})

function applyColors({ colorScheme, colors }: PageSettings) {
  for (const [name, color] of Object.entries(colors)) {
    const variable = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
    document.documentElement.style.setProperty(`--theme-${variable}`, color)
  }
  setThemePreference(colorScheme)
}

function createReporter() {
  let timer = 0
  let unsent: { fileId: string; view: EditorView } | null = null

  function flush() {
    clearTimeout(timer)
    if (!unsent) return
    const { fileId, view } = unsent
    unsent = null
    send({ type: 'change', fileId, doc: view.state.doc.toString() })
  }

  return {
    flush,
    changed(fileId: string, view: EditorView) {
      unsent = { fileId, view }
      clearTimeout(timer)
      timer = window.setTimeout(flush, CHANGE_DELAY_MS)
    },
  }
}

export function Editor() {
  const viewRef = useRef<EditorView | null>(null)
  const [file, setFile] = useState<{ fileId?: string; doc?: string }>({})
  const fileId = useRef('')
  const [reporter] = useState(createReporter)
  const [liveCompartment] = useState(() => new Compartment())
  const [extensions] = useState(() =>
    createExtensions(defaultEditorPreferences, {
      mobile: true,
      contentPaddingBottom: '6rem',
      extensions: [
        liveCompartment.of(live),
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.focusChanged) {
            if (!update.view.hasFocus) reporter.flush()
            send({ type: 'focus', focused: update.view.hasFocus })
          }
          const typed = update.transactions.some(
            (transaction) =>
              transaction.docChanged &&
              !transaction.annotation(editorSyncAnnotation),
          )
          if (typed) reporter.changed(fileId.current, update.view)
        }),
      ],
    }),
  )

  useEffect(() => {
    const view = viewRef.current!

    function receive(message: ToPage) {
      switch (message.type) {
        case 'settings': {
          const { settings } = message
          applyColors(settings)
          view.dispatch({
            effects: [
              ...createReadOnlyReconfigureEffects(settings.readOnly),
              labelEditor(settings.label),
              liveCompartment.reconfigure(settings.live ? live : []),
            ],
          })
          return
        }
        case 'document': {
          const { doc, replaces } = message
          if (message.fileId !== fileId.current) {
            reporter.flush()
            forgetImages()
            fileId.current = message.fileId
            setFile({ fileId: message.fileId, doc })
          } else if (view.state.doc.toString() === replaces) {
            view.dispatch({
              changes: { from: 0, to: view.state.doc.length, insert: doc },
              annotations: externalWriteAnnotations,
            })
          }
          return
        }
        case 'command':
          commands[message.command].run(view)
          return
        case 'insert':
          view.dispatch(view.state.replaceSelection(message.text))
          view.focus()
          return
        case 'focus':
          view.focus()
          return
        case 'blur':
          view.contentDOM.blur()
          return
        case 'image':
          settleImage(message.path, message.url)
      }
    }

    window.shadeEditor = { receive }
    document.addEventListener('visibilitychange', reporter.flush)
    send({ type: 'ready' })
    return () => {
      document.removeEventListener('visibilitychange', reporter.flush)
      delete window.shadeEditor
    }
  }, [liveCompartment, reporter])

  return (
    <CodeEditor
      viewRef={viewRef}
      extensions={extensions}
      fileId={file.fileId}
      doc={file.doc}
      style={{ height: '100%' }}
    />
  )
}
