import { Compartment, Prec, type Extension } from '@codemirror/state'
import { EditorView, ViewPlugin } from '@codemirror/view'
import { getCM, vim, Vim } from '@replit/codemirror-vim'
import { formatDocumentCommand } from '@memomori-app/shade/code/lib/codemirror/format'

Vim.defineAction('visualPaste', function (this: any, cm: any, args, vim) {
  if (cm.cm6.state.readOnly) return
  const copied = Vim.getRegisterController().getRegister('"')
  const { linewise, blockwise } = copied
  const text = copied.toString()
  this.paste(cm, args, vim)
  copied.setText(text, linewise, blockwise)
})
Vim.mapCommand(
  'p',
  'action',
  'visualPaste',
  { after: true, isEdit: true },
  { context: 'visual' },
)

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

const VISUAL_PASTE = ViewPlugin.define((view) => {
  const paste = (event: ClipboardEvent) => {
    const cm = getCM(view)
    if (!cm?.state.vim?.visualMode || !event.clipboardData) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (view.state.readOnly) return
    view.dispatch(
      view.state.replaceSelection(event.clipboardData.getData('text/plain')),
      { userEvent: 'input.paste', scrollIntoView: true },
    )
    Vim.exitVisualMode(cm as Parameters<typeof Vim.exitVisualMode>[0])
  }
  view.contentDOM.addEventListener('paste', paste, true)
  return {
    destroy: () => view.contentDOM.removeEventListener('paste', paste, true),
  }
})

const VIM = Prec.highest([VISUAL_PASTE, vim(), CARET])

export const vimCompartment = new Compartment()

export const vimMode = (on: boolean): Extension => (on ? VIM : [])

export const vimKeys = (on = true): Extension => vimCompartment.of(vimMode(on))
