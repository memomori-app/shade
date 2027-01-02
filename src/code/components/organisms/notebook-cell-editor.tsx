import { useState } from 'react'
import { Prec, type Extension } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { CodeEditor } from '@memomori-app/shade/code/components/organisms/code-editor'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function NotebookCellEditor({
  source,
  fileName,
  label,
  lineWrapping = false,
  caretAt,
  extensions = [],
  onChange,
  onRun,
  onClose,
}: {
  source: string
  fileName: string
  label: string
  lineWrapping?: boolean
  caretAt?: { x: number; y: number }
  extensions?: Extension
  onChange: (source: string) => void
  onRun: (then: 'stay' | 'next') => void
  onClose: () => void
}) {
  const actions = useLatest({ onChange, onRun, onClose })
  const [setup] = useState(() => {
    const act = (action: () => void) => () => {
      action()
      return true
    }
    return [
      Prec.highest(
        keymap.of([
          { key: 'Shift-Enter', run: act(() => actions.current.onRun('next')) },
          { key: 'Mod-Enter', run: act(() => actions.current.onRun('stay')) },
          { key: 'Escape', run: act(() => actions.current.onClose()) },
        ]),
      ),
      EditorView.updateListener.of((update) => {
        if (update.docChanged)
          actions.current.onChange(update.state.doc.toString())
      }),
      extensions,
    ]
  })

  return (
    <div data-notebook-editor>
      <CodeEditor
        doc={source}
        fileName={fileName}
        label={label}
        grow
        lineWrapping={lineWrapping}
        extensions={setup}
        onMount={(view) => {
          view.dispatch({
            selection: {
              anchor: caretAt
                ? view.posAtCoords(caretAt, false)
                : view.state.doc.length,
            },
          })
          view.focus()
        }}
      />
    </div>
  )
}
