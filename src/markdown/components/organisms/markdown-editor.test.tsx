import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import type { EditorView } from '@codemirror/view'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import '../../../../test-styles.css'

async function ask(doc: string, selected = '') {
  const viewRef = createRef<EditorView>()
  render(<MarkdownEditor doc={doc} viewRef={viewRef} />)
  const view = viewRef.current!
  const anchor = doc.indexOf(selected)
  view.focus()
  view.dispatch({ selection: { anchor, head: anchor + selected.length } })
  editorTools.link.run(view)
  const url = await screen.findByRole<HTMLInputElement>('textbox', {
    name: 'URL',
  })
  await expect.poll(() => document.activeElement).toBe(url)
  return { view, url, alt: screen.getByRole('textbox', { name: 'Alt' }) }
}

function marked({ state }: EditorView) {
  const { head } = state.selection.main
  return `${state.sliceDoc(0, head)}^${state.sliceDoc(head)}`
}

test.each([
  [
    'the selection is the alt',
    'my hut',
    'hut',
    'https://a.b',
    '',
    'my [hut](https://a.b)^',
  ],
  [
    'a link without an alt shows its URL',
    '',
    '',
    'https://a.b',
    '',
    '[https://a.b](https://a.b)^',
  ],
  [
    'an empty URL leaves the caret where it goes',
    '',
    '',
    '',
    'hut',
    '[hut](^)',
  ],
  ['both can be empty', '', '', '', '', '[^]()'],
  [
    'a URL with a space or a lone bracket still links',
    '',
    '',
    'a b(c',
    'x',
    '[x](<a b(c>)^',
  ],
  [
    'a lone bracket in the alt does not end it',
    '',
    '',
    'u',
    'a]b',
    '[a\\]b](u)^',
  ],
])('%s', async (_name, doc, selected, address, text, expected) => {
  const { view, url, alt } = await ask(doc, selected)
  if (text) await userEvent.fill(alt, text)
  if (address) await userEvent.fill(url, address)
  await userEvent.click(url)
  await userEvent.keyboard('{Enter}')
  expect(marked(view)).toBe(expected)
  await expect.poll(() => view.hasFocus).toBe(true)
  expect(screen.queryByRole('textbox', { name: 'URL' })).toBeNull()
})

test('a selected URL goes into the URL field', async () => {
  const { url, alt } = await ask('see https://a.b', 'https://a.b')
  expect(url).toHaveProperty('value', 'https://a.b')
  expect(alt).toHaveProperty('value', '')
})

test('Escape changes nothing and returns to the note', async () => {
  const { view } = await ask('my hut', 'hut')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => view.hasFocus).toBe(true)
  expect(view.state.doc.toString()).toBe('my hut')
})
