import { useEffect } from 'react'
import type { EditorView } from '@codemirror/view'
import { getCM, Vim } from '@replit/codemirror-vim'
import { formatDocumentCommand } from '@memomori-app/shade/code/lib/codemirror/format'
import { attach } from '@memomori-app/shade/code/lib/codemirror/attach'
import {
  vimCompartment,
  vimMode as vimExtension,
} from '@memomori-app/shade/code/lib/codemirror/vim-keys'

Vim.defineAction('visualPaste', (cm: any) => {
  const vimState = cm.state.vim
  const reg = vimState.registerController.getRegister(
    vimState.inputState.registerName || '"',
  )
  cm.replaceSelection(reg.toString())
})

function caseVariants(word: string): string[] {
  return [...word].reduce<string[]>(
    (variants, char) =>
      variants.flatMap((variant) => [
        variant + char.toLowerCase(),
        variant + char.toUpperCase(),
      ]),
    [''],
  )
}

export function defineVimCommand(
  name: string,
  run: (view: EditorView) => void,
) {
  for (const variant of caseVariants(name))
    Vim.defineEx(variant, variant, (cm) => run(cm.cm6))
}

defineVimCommand('f', formatDocumentCommand)
defineVimCommand('format', formatDocumentCommand)

export function useVimKeys({
  viewRef,
  viewMountId,
  vimMode,
  vimEnterNewLine,
}: {
  vimMode: boolean
  vimEnterNewLine: boolean
  viewRef: React.RefObject<EditorView | null>
  viewMountId: number
}) {
  useEffect(() => {
    if (viewRef.current)
      attach(viewRef.current, vimCompartment, vimExtension(vimMode))
  }, [viewRef, viewMountId, vimMode])

  useEffect(() => {
    if (vimMode && vimEnterNewLine) {
      Vim.noremap('<CR>', 'o<Esc>', 'normal')
      return () => {
        Vim.unmap('<CR>', 'normal')
      }
    }
  }, [viewMountId, vimMode, vimEnterNewLine])

  useEffect(() => {
    if (!vimMode) return

    Vim.mapCommand('p', 'action', 'visualPaste', {}, { context: 'visual' })

    const view = viewRef.current
    const handleSystemPaste = (event: ClipboardEvent) => {
      if (!view || !getCM(view)?.state.vim?.visualMode) return
      if (!event.clipboardData) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (view.state.readOnly) return
      view.dispatch(
        view.state.replaceSelection(event.clipboardData.getData('text/plain')),
        {
          userEvent: 'input.paste',
          scrollIntoView: true,
        },
      )
    }
    view?.contentDOM.addEventListener('paste', handleSystemPaste, true)

    return () => {
      Vim.unmap('p', 'visual')
      view?.contentDOM.removeEventListener('paste', handleSystemPaste, true)
    }
  }, [viewRef, viewMountId, vimMode])
}
