import { afterEach, describe, expect, test } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import {
  insertBlock,
  insertEmbed,
  insertInline,
  insertTable,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'

const views: EditorView[] = []

function setup(doc: string, anchor: number, head = anchor) {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({ doc, selection: { anchor, head } }),
  })
  views.push(view)
  return {
    view,
    doc: () => view.state.doc.toString(),
    selection: () => {
      const { anchor: a, head: h } = view.state.selection.main
      return { anchor: a, head: h }
    },
  }
}

afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

describe('insertInline', () => {
  test('wraps the selection and keeps it selected', () => {
    const editor = setup('say hello now', 4, 9)
    insertInline(editor.view, '**', '**')

    expect(editor.doc()).toBe('say **hello** now')
    expect(editor.selection()).toEqual({ anchor: 6, head: 11 })
  })

  test('drops the cursor between the markers when nothing is selected', () => {
    const editor = setup('ab', 1)
    insertInline(editor.view, '**', '**')

    expect(editor.doc()).toBe('a****b')
    expect(editor.selection()).toEqual({ anchor: 3, head: 3 })
  })

  test('supports asymmetric markers such as links', () => {
    const editor = setup('title', 0, 5)
    insertInline(editor.view, '[', '](url)')

    expect(editor.doc()).toBe('[title](url)')
    expect(editor.selection()).toEqual({ anchor: 1, head: 6 })
  })

  test('wraps a multi-line selection as one span', () => {
    const editor = setup('one\ntwo', 0, 7)
    insertInline(editor.view, '`', '`')

    expect(editor.doc()).toBe('`one\ntwo`')
  })
})

describe('insertBlock', () => {
  test('reuses an empty line instead of adding a blank one', () => {
    const editor = setup('', 0)
    insertBlock(editor.view, '- ')

    expect(editor.doc()).toBe('- ')
    expect(editor.selection().anchor).toBe(2)
  })

  test('starts a new line below when the current line has text', () => {
    const editor = setup('hello', 2)
    insertBlock(editor.view, '- ')

    expect(editor.doc()).toBe('hello\n- ')
    expect(editor.selection().anchor).toBe(8)
  })

  test('inserts after the current line, not at the end of the document', () => {
    const editor = setup('first\nsecond\nthird', 7)
    insertBlock(editor.view, '> ')

    expect(editor.doc()).toBe('first\nsecond\n> \n\nthird')
    expect(editor.selection().anchor).toBe(15)
  })

  test('puts the cursor between prefix and suffix for fenced blocks', () => {
    const editor = setup('hello', 5)
    insertBlock(editor.view, '```js', '```')

    expect(editor.doc()).toBe('hello\n```js\n```')
    expect(editor.selection().anchor).toBe(12)
  })

  test('a fenced block on an empty line skips the leading newline', () => {
    const editor = setup('', 0)
    insertBlock(editor.view, '```', '```')

    expect(editor.doc()).toBe('```\n```')
    expect(editor.selection().anchor).toBe(4)
  })

  test('a blank-but-not-empty line still gets its own new line', () => {
    const editor = setup('  ', 2)
    insertBlock(editor.view, '- ')

    expect(editor.doc()).toBe('  \n- ')
  })
})

test('a table does not take in the text below it', () => {
  const editor = setup('milk\n\nbread', 5)
  insertTable(editor.view, 1, 1)

  expect(editor.doc()).toBe('milk\n| Column 1 |\n| -------- |\n\nbread')
})

describe('insertEmbed', () => {
  test('opens the embed on its own line with the cursor inside the brackets', () => {
    const editor = setup('some text', 4)
    insertEmbed(editor.view)

    expect(editor.doc()).toBe('some text\n![[]]')
    expect(editor.selection()).toEqual({ anchor: 13, head: 13 })
  })

  test('reuses an empty line instead of adding a blank one', () => {
    const editor = setup('para\n\ntail', 5)
    insertEmbed(editor.view)

    expect(editor.doc()).toBe('para\n![[]]\ntail')
    expect(editor.selection()).toEqual({ anchor: 8, head: 8 })
  })
})
