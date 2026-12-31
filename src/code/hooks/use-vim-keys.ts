import { useEffect } from 'react'
import type { EditorView } from '@codemirror/view'
import { Vim } from '@replit/codemirror-vim'
import { attach } from '@memomori-app/shade/code/lib/codemirror/attach'
import {
  vimCompartment,
  vimMode as vimExtension,
} from '@memomori-app/shade/code/lib/codemirror/vim-keys'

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
}
