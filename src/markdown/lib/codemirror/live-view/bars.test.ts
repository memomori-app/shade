import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { linkCompletion } from '@memomori-app/shade/markdown/lib/codemirror/link-completion'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { selectionBar } from '@memomori-app/shade/markdown/lib/codemirror/selection-bar'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import '../../../../../test-styles.css'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dom.parentElement?.remove()
    view.destroy()
  }
})

function setup(doc: string, selected: string, length = 0) {
  const parent = document.createElement('div')
  parent.style.cssText = 'width: 600px; padding-top: 60px'
  document.body.append(parent)
  const openLink = vi.fn()
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: createMarkdownSetup(
        {},
        {
          extensions: [
            liveView({
              draw: drawHtml(async () => '<img width="200" height="200">'),
              openLink,
              embedSource: 'editable',
            }),
            selectionBar([editorTools.bold, editorTools.italic]),
            linkCompletion(async () => {
              await new Promise((resolve) => setTimeout(resolve, 30))
              return [{ label: 'Hut', apply: 'hut]]' }]
            }),
          ],
        },
      ),
    }),
  })
  views.push(view)
  const anchor = doc.indexOf(selected)
  view.focus()
  view.dispatch({
    selection: { anchor, head: anchor + length },
    userEvent: 'select',
  })
  return { view, openLink }
}

const bars = (view: EditorView) =>
  [...view.dom.querySelectorAll('.cm-editor-bar')].filter((bar) =>
    bar.checkVisibility({ visibilityProperty: true }),
  )

const shownBar = async (view: EditorView, label: string) => {
  await vi.waitFor(() =>
    expect(bars(view).map((bar) => bar.ariaLabel)).toEqual([label]),
  )
  return bars(view)[0]!
}

async function press(view: EditorView, bar: string, button: string) {
  const shown = await shownBar(view, bar)
  const found = [...shown.querySelectorAll('button')].find(
    ({ ariaLabel, textContent }) => (ariaLabel ?? textContent) === button,
  )
  await userEvent.click(found!)
  return view.state.doc.toString()
}

test.each([
  ['a [hut](https://a.b "x") b', 'hut', 'a hut b'],
  ['a [[places/hut|The hut]] b', 'hut', 'a The hut b'],
  ['a [hut]() b', 'hut', 'a hut b'],
])('removing the link in %s keeps its words', async (doc, at, expected) => {
  const { view } = setup(doc, at)
  expect(await press(view, 'Link', 'Remove')).toBe(expected)
})

test('the link bar opens the link as it is written', async () => {
  const { view, openLink } = setup('a [hut](https://a.b) b', 'hut')
  await press(view, 'Link', 'Open')
  expect(openLink).toHaveBeenCalledWith(
    '[hut](https://a.b)',
    expect.any(MouseEvent),
  )
})

test.each([
  ['a [^1] b\n\n[^1]: note', '^1'],
  ['`[hut](https://a.b)`', 'hut'],
  ['![hut](https://a.b) c', 'hut'],
])('%s has no link bar', async (doc, at) => {
  const { view } = setup(doc, at)
  await new Promise(requestAnimationFrame)
  expect(bars(view)).toEqual([])
})

test.each([
  ['![[hut.jpg]]', 'Small', '![[hut.jpg|300]]'],
  ['![[hut.jpg|640x480]]', 'Medium', '![[hut.jpg|500]]'],
  ['![[trip#Day 1|300]]', 'Full', '![[trip#Day 1]]'],
  ['![a](hut.jpg)', 'Small', '![a](hut.jpg){width=300}'],
  [
    '![a](hut.jpg){.wide width="20" height=9}',
    'Medium',
    '![a](hut.jpg){.wide width=500}',
  ],
  ['![a](hut.jpg){width=20}', 'Full', '![a](hut.jpg)'],
  ['![[hut.jpg|300]]', 'Delete embed', ''],
])('%s set to %s', async (source, size, expected) => {
  const { view } = setup(`intro\n\n${source}\n\nend`, source)
  expect(await press(view, 'Embed', size)).toBe(`intro\n\n${expected}\n\nend`)
  expect(view.hasFocus).toBe(true)
})

test('an embed with a caption offers no size, since the size would replace it', async () => {
  const { view } = setup('intro\n\n![[hut.jpg|In winter]]\n\nend', 'hut')
  const bar = await shownBar(view, 'Embed')
  const shown = [...bar.querySelectorAll('button')].filter((button) =>
    button.checkVisibility(),
  )
  expect(shown.map((button) => button.ariaLabel)).toEqual(['Delete embed'])
})

test('without a URL field of its own, Edit selects the URL', async () => {
  const { view } = setup('a [hut](https://a.b) b', 'hut')
  expect(await press(view, 'Link', 'Edit')).toBe('a [hut](https://a.b) b')
  const { from, to } = view.state.selection.main
  expect(view.state.sliceDoc(from, to)).toBe('https://a.b')
})

test('the picture bar lies on the picture and leaves its text clear', async () => {
  const { view } = setup('intro\n\n![[hut.jpg]]\n\nend', 'hut')
  await vi.waitFor(() => {
    const [bar] = bars(view)
    const picture = view.dom.querySelector('img')!.getBoundingClientRect()
    const { top, bottom } = bar!.getBoundingClientRect()
    expect(top).toBeGreaterThan(picture.top)
    expect(bottom).toBeLessThan(picture.bottom)
  })
})

const GRID = '::: grid\n::: col\none\n:::\n::: col\ntwo\n:::\n:::'

test('the container bar adds and deletes the part at the caret', async () => {
  const { view } = setup(GRID, 'two')
  expect(await press(view, 'Container', 'Delete')).toBe(
    '::: grid\n::: col\none\n:::\n:::',
  )
  expect(await press(view, 'Container', 'Add')).toBe(
    '::: grid\n::: col\none\n:::\n::: col\nColumn 2\n:::\n:::',
  )
  expect(await press(view, 'Container', 'Add')).toContain('\nColumn 3\n')
  const { from, to } = view.state.selection.main
  expect(view.state.sliceDoc(from, to)).toBe('Column 3')
  view.dispatch({ selection: { anchor: from, head: to } })
  await shownBar(view, 'Selection')
  view.dispatch({ selection: { anchor: from } })
  expect(await press(view, 'Container', 'Delete container')).toBe('')
})

test.each([
  ['a code block', 'a\n\n```js\nwater\n```\n\nb', 'a\n\n\n\nb'],
  ['an empty one', 'a\n\n```water\n```\n\nb', 'a\n\n\n\nb'],
  ['one in a quote', '> a\n> ```\n> water\n> ```\n> b', '> a\n> \n> b'],
  ['one of two', '```\nsalt\n```\n```\nwater\n```', '```\nsalt\n```\n'],
  [
    'one in a column',
    '::: grid\n::: col\none\n\n```\nwater\n```\n:::\n:::',
    '::: grid\n::: col\none\n\n\n:::\n:::',
  ],
])('the trash on %s deletes that block alone', async (_name, doc, expected) => {
  const { view } = setup(doc, 'water')
  expect(await press(view, 'Code block', 'Delete code block')).toBe(expected)
  expect(view.hasFocus).toBe(true)
})

test('selected words in a cell get the selection bar in place of the table bar', async () => {
  const { view } = setup('| Hut |\n| --- |\n| Berliner |', 'Berliner', 8)
  expect(await press(view, 'Selection', 'Bold')).toContain('| **Berliner** |')
  view.dispatch({ selection: { anchor: view.state.doc.length - 3 } })
  await shownBar(view, 'Table')
})

test('selected code keeps the code block bar', async () => {
  const { view } = setup('```\nwater\n```', 'water', 5)
  await shownBar(view, 'Code block')
})

test('no bar comes back while open suggestions are looked up again', async () => {
  const { view } = setup('| Dinner | Day |\n| --- | --- |\n| x | Mon |', 'x')
  await shownBar(view, 'Table')
  await userEvent.keyboard('![[')
  const list = () => view.dom.querySelector('.cm-tooltip-autocomplete')
  await vi.waitFor(() => {
    expect(list()).not.toBeNull()
    expect(bars(view)).toEqual([])
  })
  let seen = 0
  const watcher = new MutationObserver(() => (seen += bars(view).length))
  watcher.observe(view.dom, {
    attributes: true,
    attributeFilter: ['style'],
    subtree: true,
  })
  for (const letter of 'hut') {
    await userEvent.keyboard(letter)
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  watcher.disconnect()
  expect(list()).not.toBeNull()
  expect(seen).toBe(0)
  await userEvent.keyboard('{Escape}')
  await shownBar(view, 'Table')
})
