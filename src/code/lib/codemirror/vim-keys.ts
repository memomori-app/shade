import { Compartment, Prec, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { vim } from '@replit/codemirror-vim'

const CARET = EditorView.theme({
  '.cm-fat-cursor': {
    background: 'var(--theme-selected) !important',
    color: 'var(--theme-on-primary) !important',
  },
  '&:not(.cm-focused) .cm-fat-cursor': {
    background: 'none !important',
    outline: 'solid 1px var(--theme-selected) !important',
    color: 'transparent !important',
  },
})

const VIM = Prec.highest([vim(), CARET])

export const vimCompartment = new Compartment()

export const vimMode = (on: boolean): Extension => (on ? VIM : [])

export const vimKeys = (on = true): Extension => vimCompartment.of(vimMode(on))
