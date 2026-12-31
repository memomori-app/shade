import { markdown } from '@codemirror/lang-markdown'
import { yamlFrontmatter } from '@codemirror/lang-yaml'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  blockInsertion,
  fileDropLine,
  fileDropPosition,
  type DropFiles,
} from '@memomori-app/shade/markdown/lib/codemirror/file-drop-line'

let view: EditorView
const onDrop = vi.fn<DropFiles>()

beforeEach(() => onDrop.mockClear())

afterEach(() => {
  view?.destroy()
  document.body.replaceChildren()
})

function editor(doc: string) {
  view = new EditorView({
    parent: document.body,
    state: EditorState.create({
      doc,
      extensions: [markdown(), fileDropLine(onDrop)],
    }),
  })
  return view
}

function drag(
  target: Element,
  type: string,
  types: string[],
  files: File[] = [],
) {
  const event = new DragEvent(type, {
    bubbles: true,
    cancelable: true,
    clientY: topOf(view.state.doc.length),
  })
  Object.defineProperty(event, 'dataTransfer', { value: { types, files } })
  target.dispatchEvent(event)
  return event
}

const topOf = (pos: number) => view.documentTop + view.lineBlockAt(pos).top

test('files land between blocks, never inside a list or a code block', () => {
  const doc = 'One\n\n- a\n- b\n- c\n\n```\nx\n\ny\n```\n\nLast'
  editor(doc)

  expect(fileDropPosition(view, topOf(0) - 50)).toBe(0)
  expect(fileDropPosition(view, topOf(doc.indexOf('- a')) + 4)).toBe(
    doc.indexOf('- a'),
  )
  expect(fileDropPosition(view, topOf(doc.indexOf('\n```\n\nLast') + 1))).toBe(
    doc.indexOf('```\n\nLast') + 5,
  )
  expect(fileDropPosition(view, topOf(doc.length) + 200)).toBe(doc.length)
})

test('files never land above the properties', () => {
  view = new EditorView({
    parent: document.body,
    state: EditorState.create({
      doc: '---\ntag: a\n---\n\nOne',
      extensions: [yamlFrontmatter({ content: markdown() })],
    }),
  })

  expect(fileDropPosition(view, topOf(0) - 50)).toBe(16)
})

test('what lands there is a block of its own', () => {
  const insert = (doc: string, pos: number) => {
    const state = EditorState.create({ doc })
    return state
      .update({ changes: blockInsertion(state, pos, '![[a.jpg]]') })
      .state.doc.toString()
  }

  expect(insert('', 0)).toBe('![[a.jpg]]')
  expect(insert('One\n\nTwo', 5)).toBe('One\n\n![[a.jpg]]\n\nTwo')
  expect(insert('One\n# Two', 4)).toBe('One\n\n![[a.jpg]]\n\n# Two')
  expect(insert('One', 3)).toBe('One\n\n![[a.jpg]]')
})

test('the line shows only while files hang over an editor that takes them', () => {
  editor('One\n\nTwo')
  const line = view.dom.querySelector<HTMLElement>('.cm-file-drop-line')!

  drag(view.contentDOM, 'dragover', ['text/plain'])
  expect(line.hidden).toBe(true)
  drag(view.contentDOM, 'dragover', ['Files'])
  expect(line.hidden).toBe(false)
  drag(view.contentDOM, 'dragleave', ['Files'])
  expect(line.hidden).toBe(true)
})

test('a drop anywhere in the pane that promises to take files lands at the nearest block', () => {
  editor('One\n\nTwo')
  const pane = document.createElement('div')
  const margin = document.createElement('p')
  pane.dataset.dropNotice = 'Add to a.md'
  document.body.append(pane)
  pane.append(view.dom, margin)
  const file = new File(['x'], 'a.jpg')

  const dropped = drag(margin, 'drop', ['Files'], [file])
  expect(dropped.defaultPrevented).toBe(true)
  expect(onDrop.mock.calls).toEqual([[view, [file], 5]])

  drag(document.body, 'drop', ['Files'], [file])
  expect(onDrop).toHaveBeenCalledTimes(1)
})

test('a picture dragged from the page itself is not taken as a new file', () => {
  editor('One')

  drag(document.body, 'dragstart', ['Files'])
  drag(view.contentDOM, 'drop', ['Files'], [new File(['x'], 'a.jpg')])

  expect(onDrop).not.toHaveBeenCalled()
})
