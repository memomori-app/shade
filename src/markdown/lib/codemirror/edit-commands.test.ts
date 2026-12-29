import { afterEach, expect, test } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { setKeybindings } from '@memomori-app/shade/core/lib/shortcuts'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { componentShortcuts } from '@memomori-app/shade/markdown/lib/component-shortcuts'
import {
  defaultEditorPreferences,
  type EditorPreferences,
} from '@memomori-app/shade/markdown/state/domain/editor-preferences'

let view: EditorView

afterEach(() => {
  view.destroy()
  setKeybindings({})
})

function open({
  readOnly = false,
  ...preferences
}: Partial<EditorPreferences> & { readOnly?: boolean } = {}) {
  view = new EditorView({
    parent: document.body,
    state: EditorState.create({
      doc: 'milk',
      selection: { anchor: 0, head: 4 },
      extensions: createExtensions(
        { ...defaultEditorPreferences, ...preferences },
        { readOnly },
      ),
    }),
  })
}

function press(key: string, init: KeyboardEventInit = {}) {
  view.contentDOM.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  )
  return view.state.doc.toString()
}

test.each<[string, KeyboardEventInit, string]>([
  ['b', {}, '**milk**'],
  ['i', {}, '*milk*'],
  ['X', { shiftKey: true }, '~~milk~~'],
  ['H', { shiftKey: true }, '==milk=='],
  ['C', { shiftKey: true }, '`milk`'],
  ['2', { altKey: true, code: 'Digit2' }, '## milk'],
  ['&', { shiftKey: true, code: 'Digit7' }, '1. milk'],
  ['*', { shiftKey: true, code: 'Digit8' }, '- milk'],
  ['(', { shiftKey: true, code: 'Digit9' }, '- [ ] milk'],
  ['>', { shiftKey: true }, '> milk'],
  ['E', { shiftKey: true }, '```\nmilk\n```'],
  ['k', {}, '[milk](url)'],
])('Ctrl and %s edits the note', (key, init, text) => {
  open()
  expect(press(key, init)).toBe(text)
})

test('a command follows the key the user chose', () => {
  open()
  setKeybindings({ bold: ['Mod-j'], divider: [] })
  expect(press('b')).toBe('milk')
  expect(press('j')).toBe('**milk**')
})

test('a read-only note stays as it is', () => {
  open({ readOnly: true })
  expect(press('b')).toBe('milk')
})

test('Vim keeps its own keys', () => {
  open({ vimMode: true })
  expect(press('b', { keyCode: 66 })).toBe('milk')
})

test('no two commands share a key', () => {
  const keys = Object.values(componentShortcuts).flatMap(({ keys }) => [
    ...keys,
  ])
  expect(new Set(keys).size).toBe(keys.length)
})
