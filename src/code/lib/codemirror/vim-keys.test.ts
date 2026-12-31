import { afterEach, expect, test } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { getCM, Vim } from '@replit/codemirror-vim'
import { vimKeys } from '@memomori-app/shade/code/lib/codemirror/vim-keys'

let view: EditorView

afterEach(() => view.destroy())

function mount({ readOnly = false, doc = 'one two' } = {}) {
  view = new EditorView({
    state: EditorState.create({
      doc,
      extensions: [vimKeys(), EditorState.readOnly.of(readOnly)],
    }),
    parent: document.body,
  })
}

function type(...keys: string[]) {
  for (const key of keys) Vim.handleKey(getCM(view)!, key, 'user')
}

function paste(text: string) {
  const clipboardData = new DataTransfer()
  clipboardData.setData('text/plain', text)
  view.contentDOM.dispatchEvent(
    new ClipboardEvent('paste', {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  )
}

test('p in visual mode replaces the selection and keeps the register', () => {
  mount()
  type('y', 'e', 'w', 'v', 'e', 'p')
  expect(view.state.doc.toString()).toBe('one one')
  Vim.getRegisterController().getRegister('"').setText('six')
  type('0', 'v', 'e', 'p')
  type('w', 'v', 'e', 'p')
  expect(view.state.doc.toString()).toBe('six six')
})

test('a copied line replaces the picked line without a blank one', () => {
  mount({ doc: 'one\ntwo\nthree' })
  type('y', 'y', 'j', 'V', 'p')
  expect(view.state.doc.toString()).toBe('one\none\nthree')
  type('j', 'V', 'p')
  expect(view.state.doc.toString()).toBe('one\none\none')
})

test('p in visual mode takes the named register', () => {
  mount({ doc: 'one\ntwo\nthree' })
  type('"', 'a', 'y', 'y', 'j', 'y', 'y', 'j', 'V', '"', 'a', 'p')
  expect(view.state.doc.toString()).toBe('one\ntwo\none')
})

test('a system paste in visual mode replaces the whole selection', () => {
  mount()
  type('v', 'e')
  paste('three')
  expect(view.state.doc.toString()).toBe('three two')
})

test('a system paste in visual mode leaves a locked text alone', () => {
  mount({ readOnly: true })
  type('v', 'e')
  paste('three')
  expect(view.state.doc.toString()).toBe('one two')
})
