import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import type { EditorView } from '@codemirror/view'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { slashMenu } from '@memomori-app/shade/markdown/lib/codemirror/slash-menu'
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
  return { view, url }
}

function marked({ state }: EditorView) {
  const { head } = state.selection.main
  return `${state.sliceDoc(0, head)}^${state.sliceDoc(head)}`
}

test.each([
  [
    'the selection is the text',
    'my hut',
    'hut',
    'https://a.b',
    'my [hut](https://a.b)^',
  ],
  [
    'without a selection the link shows its URL',
    '',
    '',
    'https://a.b',
    '[https://a.b](https://a.b)^',
  ],
  [
    'an empty URL leaves the caret where it goes',
    'my hut',
    'hut',
    '',
    'my [hut](^)',
  ],
  ['both can be empty', '', '', '', '[^]()'],
  [
    'a URL with a space or a lone bracket still links',
    'x',
    'x',
    'a b(c',
    '[x](<a b(c>)^',
  ],
  [
    'a lone bracket in the text does not end it',
    'a]b',
    'a]b',
    'u',
    '[a\\]b](u)^',
  ],
])('%s', async (_name, doc, selected, address, expected) => {
  const { view, url } = await ask(doc, selected)
  if (address) await userEvent.fill(url, address)
  await userEvent.keyboard('{Enter}')
  expect(marked(view)).toBe(expected)
  await expect.poll(() => view.hasFocus).toBe(true)
  expect(screen.queryByRole('textbox', { name: 'URL' })).toBeNull()
})

test('saving a link does not submit the form around the editor', async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const viewRef = createRef<EditorView>()
  render(
    <form onSubmit={onSubmit}>
      <MarkdownEditor doc="" viewRef={viewRef} />
    </form>,
  )
  editorTools.link.run(viewRef.current!)
  await userEvent.fill(
    await screen.findByRole('textbox', { name: 'URL' }),
    'https://a.b',
  )
  await userEvent.keyboard('{Enter}')
  expect(viewRef.current!.state.doc.toString()).toContain('(https://a.b)')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('a selected URL goes into the URL field', async () => {
  const { url } = await ask('see https://a.b', 'https://a.b')
  expect(url).toHaveProperty('value', 'https://a.b')
})

test('Escape changes nothing and returns to the note', async () => {
  const { view } = await ask('my hut', 'hut')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => view.hasFocus).toBe(true)
  expect(view.state.doc.toString()).toBe('my hut')
})

test('in a link the field changes its URL and keeps the rest', async () => {
  const { view, url } = await ask('my [hut](<https://a b> "x") now', 'hut')
  expect(url).toHaveProperty('value', 'https://a b')
  await userEvent.keyboard('https://c.d{Enter}')
  expect(view.state.doc.toString()).toBe('my [hut](https://c.d "x") now')
})

const emojiMenu = slashMenu([
  { label: 'Insert', items: [editorTools.table, editorTools.emoji] },
])

const TABLE = '| a | b |\n| --- | --- |\n| milk ^ | c |'

test.each([
  ['on an empty line', '^', '^'],
  ['in a sentence', 'so ^ good', 'so ^ good'],
  ['in a list', '- ^', '- ^'],
  ['in Japanese, without a space', '牛乳^', '牛乳^'],
  ['in a table cell', TABLE, TABLE],
])('/emoji puts the picked emoji %s', async (_name, before, after) => {
  const viewRef = createRef<EditorView>()
  render(
    <MarkdownEditor
      doc={before.replace('^', '')}
      viewRef={viewRef}
      extensions={emojiMenu}
    />,
  )
  const view = viewRef.current!
  view.focus()
  view.dispatch({ selection: { anchor: before.indexOf('^') } })
  await userEvent.keyboard('/emo')
  await screen.findByRole('option', { name: 'Emoji' })
  await new Promise((resolve) => setTimeout(resolve, 100))
  await userEvent.keyboard('{Enter}')
  await userEvent.click(
    await screen.findByRole(
      'gridcell',
      { name: 'Grinning face' },
      { timeout: 5000 },
    ),
  )
  expect(marked(view)).toBe(after.replace('^', '😀^'))
  await expect.poll(() => view.hasFocus).toBe(true)
})

test('Escape in the emoji picker returns to the note', async () => {
  const viewRef = createRef<EditorView>()
  render(<MarkdownEditor doc="" viewRef={viewRef} extensions={emojiMenu} />)
  const view = viewRef.current!
  view.focus()
  await userEvent.keyboard('/emo')
  await userEvent.click(await screen.findByRole('option', { name: 'Emoji' }))
  const search = await screen.findByRole('searchbox')
  await expect.poll(() => document.activeElement).toBe(search)
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => view.hasFocus).toBe(true)
  expect(view.state.doc.toString()).toBe('')
})
