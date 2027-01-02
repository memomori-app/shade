import { afterEach, expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { currentCompletions } from '@codemirror/autocomplete'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { fakeVisualViewport } from '@memomori-app/shade/core/test-fixtures/keyboard'
import { linkCompletion } from '@memomori-app/shade/markdown/lib/codemirror/link-completion'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import { slashMenu } from '@memomori-app/shade/markdown/lib/codemirror/slash-menu'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { layoutTools } from '@memomori-app/shade/markdown/lib/layout-tools'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dom.parentElement?.remove()
    view.destroy()
  }
})

function setup(doc: string, at = doc.length) {
  const parent = document.createElement('div')
  document.body.append(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      selection: { anchor: at },
      extensions: createMarkdownSetup(
        {},
        {
          extensions: [
            liveView({
              draw: drawHtml(async (source) => `<p>${source}</p>`),
              openLink: () => {},
            }),
            linkCompletion(() => [
              { label: 'Hut', apply: 'hut]]' },
              { label: 'cabin.md', displayLabel: 'The cabin' },
            ]),
            slashMenu([
              {
                label: 'Heading',
                items: [editorTools.heading1, editorTools.heading2],
              },
              {
                label: 'Insert',
                items: [editorTools.table, editorTools.emoji],
              },
              {
                label: 'Container',
                items: [layoutTools.grid, layoutTools.alert],
              },
            ]),
          ],
        },
      ),
    }),
  })
  views.push(view)
  view.focus()
  return view
}

const LIST = '.cm-tooltip-autocomplete'

const text = (view: EditorView) => view.state.doc.toString()

async function offered(view: EditorView, first: string) {
  await expect.poll(() => currentCompletions(view.state)[0]?.label).toBe(first)
  await new Promise((resolve) => setTimeout(resolve, 100))
}

test.each([
  ['/', 'Heading 1', 'milk\n# '],
  ['/h2', 'Heading 2', 'milk\n## '],
  ['/war', 'Alert: Warning', 'milk\n\n::: alert {type="warning"}\nText\n:::'],
])('%s and Enter insert %s', async (typed, label, expected) => {
  const view = setup('milk\n')
  await userEvent.keyboard(typed)
  await offered(view, label)
  await userEvent.keyboard('{Enter}')
  expect(text(view)).toBe(expected)
})

test('a table comes with cells to fill, from its first column on', async () => {
  const view = setup('')
  await userEvent.keyboard('/tab')
  await offered(view, 'Table')
  await userEvent.keyboard('{Enter}')
  expect(text(view)).toBe(
    [
      '| Column 1 | Column 2 | Column 3 |',
      '| -------- | -------- | -------- |',
      '| Cell     | Cell     | Cell     |',
      '| Cell     | Cell     | Cell     |',
    ].join('\n'),
  )
  await userEvent.keyboard('Dinner')
  expect(view.state.doc.line(1).text).toBe('| Dinner | Column 2 | Column 3 |')
})

test('links still complete beside the menu', async () => {
  const view = setup('see ')
  await userEvent.keyboard('[[[[')
  await offered(view, 'Hut')
  await userEvent.keyboard('{Enter}')
  expect(text(view)).toBe('see [[hut]]')
})

test.each([
  ['/', 'after words', 'and ', undefined],
  ['/tab', 'after words', 'and ', undefined],
  ['/emo', 'in an address', 'a.b', undefined],
  ['/emo', 'in inline code', '`a `', 3],
  ['/', 'in a code block', '```\n\n```', 4],
  ['/', 'in front matter', '---\n\n---\n', 4],
])('%s %s opens nothing', async (typed, _name, doc, at) => {
  const view = setup(doc, at)
  await userEvent.keyboard(typed)
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(currentCompletions(view.state)).toEqual([])
  expect(text(view)).toContain('/')
})

test('menus given as a function are read again each time the list opens', async () => {
  let label = 'Kyoto'
  const parent = document.createElement('div')
  document.body.append(parent)
  const view = new EditorView({
    parent,
    extensions: createMarkdownSetup(
      {},
      {
        extensions: [
          slashMenu(() => [
            { label: 'Places', items: [{ ...editorTools.quote, label }] },
          ]),
        ],
      },
    ),
  })
  views.push(view)
  view.focus()

  await userEvent.keyboard('/')
  await offered(view, 'Kyoto')
  label = 'Nara'
  await userEvent.keyboard('{Escape}{Backspace}/')
  await offered(view, 'Nara')
})

test('a row with a word that starts with the letters typed comes before loose matches', async () => {
  const view = setup('')
  await userEvent.keyboard('/a')
  await offered(view, 'Alert: Info')
  await userEvent.keyboard('{Backspace}h2')
  await offered(view, 'Heading 2')
})

test('the list stays above an on-screen keyboard', async () => {
  const view = setup('milk\n')
  const top = view.dom.getBoundingClientRect().bottom
  const visible = top + 200
  fakeVisualViewport().set({ height: visible })

  await userEvent.keyboard('/')
  await offered(view, 'Heading 1')

  const list = document.querySelector('.cm-tooltip-autocomplete')!
  await expect
    .poll(() => list.getBoundingClientRect().bottom)
    .toBeLessThanOrEqual(visible)
})

test('a formula under the line stays while the list is open', async () => {
  const view = setup('\n$$\nx^2\n$$', 0)
  const formula = () => view.dom.querySelector('.cm-live-block')
  await expect.poll(formula).not.toBeNull()
  await userEvent.keyboard('/')
  await expect.poll(() => view.dom.querySelector(LIST)).not.toBeNull()
  expect(formula()!.checkVisibility()).toBe(true)
})

test('a link shows the label it is given to display', async () => {
  const view = setup('')
  await userEvent.keyboard('[[[[')
  await expect
    .poll(() => view.dom.querySelector(LIST)?.textContent)
    .toContain('The cabin')
  expect(view.dom.querySelectorAll('.cm-note-completion')[1]?.textContent).toBe(
    'The cabin',
  )
})
