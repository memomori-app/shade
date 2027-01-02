import { afterEach, expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { currentCompletions } from '@codemirror/autocomplete'
import { EditorView } from '@codemirror/view'
import { emojiCompletion } from '@memomori-app/shade/markdown/lib/codemirror/emoji-completion'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'

let view: EditorView | undefined

afterEach(() => {
  view?.dom.parentElement?.remove()
  view?.destroy()
})

function setup(marked: string) {
  const parent = document.createElement('div')
  document.body.append(parent)
  view = new EditorView({
    parent,
    doc: marked.replace('^', ''),
    selection: { anchor: marked.indexOf('^') },
    extensions: createMarkdownSetup({}, { extensions: [emojiCompletion()] }),
  })
  view.focus()
  return view
}

const TABLE = '| a | b |\n| --- | --- |\n| ^ | c |'

test.each([
  ['in a sentence', 'so ^ good', ':tad', 'so 🎉 good'],
  ['on an empty line', '^', ':tada', '🎉'],
  ['in capitals', '^', ':TAD', '🎉'],
  ['that is a number', '^', ':+1', '👍'],
  ['in bold', '**^**', ':tad', '**🎉**'],
  ['in a table cell', TABLE, ':tad', TABLE.replace('^', '🎉')],
  ['before a closing colon', '^:', ':tad', '🎉'],
])('Enter takes the emoji %s', async (_name, doc, typed, expected) => {
  const view = setup(doc)
  await userEvent.keyboard(typed)
  await expect.poll(() => currentCompletions(view.state).length).not.toBe(0)
  await new Promise((resolve) => setTimeout(resolve, 100))
  await userEvent.keyboard('{Enter}')
  expect(view.state.doc.toString()).toBe(expected)
})

test('shorter names come first, and each emoji once', async () => {
  const view = setup('^')
  await userEvent.keyboard(':thumbs')
  await expect
    .poll(() => currentCompletions(view.state).map(({ label }) => label))
    .toEqual(['thumbsup', 'thumbsdown'])
})

test.each([
  ['a time', 'at ^', '10:30'],
  ['a label', '^', 'note:tada'],
  ['a smiley', '^', ':D'],
  ['a container', '^', ':::tada'],
  ['a column line', '^', '| a |{Enter}|:--'],
  ['a finished name', '^', ':tada:'],
  ['inline code', '`a ^`', ':tad'],
  ['a code block', '```\n^\n```', ':tad'],
  ['front matter', '---\n^\n---\n', ':tad'],
])('%s suggests nothing', async (_name, doc, typed) => {
  const view = setup(doc)
  await userEvent.keyboard(typed)
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(currentCompletions(view.state)).toEqual([])
})
