import { afterEach, describe, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { EditorSelection, EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { editCommands } from '@memomori-app/shade/markdown/lib/codemirror/edit-commands'
import { linkCompletion } from '@memomori-app/shade/markdown/lib/codemirror/link-completion'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveLayouts } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { tableAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import { writtenBlocks } from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import { slashMenu } from '@memomori-app/shade/markdown/lib/codemirror/slash-menu'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dom.parentElement?.remove()
    view.destroy()
  }
})

async function open(marked: string, readOnly = false) {
  const anchor = marked.indexOf('‸')
  const parent = document.createElement('div')
  parent.style.width = '600px'
  document.body.appendChild(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: marked.replace('‸', ''),
      extensions: createMarkdownSetup(
        { readOnly },
        {
          extensions: [
            liveView({
              draw: drawHtml(async (source) => {
                const el = document.createElement('div')
                el.textContent = source
                return `<p>${el.innerHTML}</p>`
              }),
              openLink: () => {},
              fences: ['mermaid', 'csv'],
              embedSource: 'editable',
            }),
            linkCompletion(() => [{ label: 'a note' }]),
            slashMenu([
              { label: 'Blocks', items: [{ label: 'Heading', run() {} }] },
            ] as unknown as Parameters<typeof slashMenu>[0]),
          ],
        },
      ),
    }),
  })
  views.push(view)
  await vi.waitFor(() => {
    for (const slot of parent.querySelectorAll('.cm-live-slot-drawn'))
      expect(slot.querySelector('p')).not.toBeNull()
  })
  if (anchor >= 0) {
    view.focus()
    view.dispatch({ selection: { anchor }, userEvent: 'select' })
  }
  return view
}

const text = (view: EditorView) => view.state.doc.toString()

const caret = (view: EditorView) => {
  const { head, empty } = view.state.selection.main
  expect(empty).toBe(true)
  return `${view.state.sliceDoc(0, head)}‸${view.state.sliceDoc(head)}`
}

const selected = ({ state }: EditorView) =>
  state.sliceDoc(state.selection.main.from, state.selection.main.to)

function paste(view: EditorView, pasted: string) {
  const clipboardData = new DataTransfer()
  clipboardData.setData('text/plain', pasted)
  view.contentDOM.dispatchEvent(
    new ClipboardEvent('paste', {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  )
}

function kindAt({ state }: EditorView, pos: number) {
  const { layouts } = state.facet(liveLayouts)
  return [
    ...writtenBlocks(state, pos).map(({ kind }) => kind),
    ...(tableAt(state, pos) ? ['table'] : []),
    ...layouts
      .filter(({ from, to }) => from <= pos && pos <= to)
      .map(({ node }) => node.name),
  ]
}

type Case = {
  doc: string
  all?: string
  outer?: string
  pasted?: string
}

const BLOCKS: Record<string, Case> = {
  'code with a language': {
    doc: '```js\nlet a = on‸e\nlet b\n```',
    all: 'let a = one\nlet b',
  },
  'code without a language': {
    doc: '```\non‸e\ntwo\n```',
    all: 'one\ntwo',
  },
  'code between tildes': { doc: '~~~\non‸e\ntwo\n~~~', all: 'one\ntwo' },
  'indented code': {
    doc: '    on‸e\n    two',
    all: 'one\n    two',
    pasted: '    ',
  },
  'code in a list': {
    doc: '- item\n\n  ```js\n  on‸e\n  two\n  ```',
    all: 'one\n  two',
    pasted: '  ',
  },
  'code in a quote': {
    doc: '> ```js\n> on‸e\n> two\n> ```',
    all: 'one\n> two',
    outer: '```js\n> one\n> two\n> ```',
    pasted: '> ',
  },
  'code in a callout': {
    doc: '> [!NOTE] Title\n> ```js\n> on‸e\n> two\n> ```',
    all: 'one\n> two',
    outer: '```js\n> one\n> two\n> ```',
    pasted: '> ',
  },
  'code in a column': {
    doc: '::: grid\n::: col\n```js\non‸e\ntwo\n```\n:::\n::: col\nx\n:::\n:::',
    all: 'one\ntwo',
    outer: '```js\none\ntwo\n```',
  },
  'a drawn diagram': {
    doc: '```mermaid\ngraph TD\non‸e-->two\n```',
    all: 'graph TD\none-->two',
  },
  'drawn CSV': { doc: '```csv\na,b\non‸e,two\n```', all: 'a,b\none,two' },
  math: { doc: '$$\non‸e\ntwo\n$$', all: 'one\ntwo' },
  'math in a quote': {
    doc: '> $$\n> on‸e\n> two\n> $$',
    all: 'one\n> two',
    outer: '$$\n> one\n> two\n> $$',
    pasted: '> ',
  },
  'a quote': { doc: '> on‸e\n> two', all: 'one\n> two', pasted: '> ' },
  'a callout': {
    doc: '> [!NOTE] Title\n> on‸e\n> two',
    all: 'one\n> two',
    pasted: '> ',
  },
  'a nested quote': {
    doc: '> > on‸e\n> > two',
    all: 'one\n> > two',
    outer: '> one\n> > two',
    pasted: '> > ',
  },
  HTML: {
    doc: '<div>\non‸e\ntwo\n</div>',
    all: '<div>\none\ntwo\n</div>',
  },
  properties: {
    doc: '---\ntitle: on‸e\ntags: two\n---',
    all: 'title: one\ntags: two',
  },
  'an alert': {
    doc: '::: alert type="info"\non‸e\n\ntwo\n:::',
    all: 'one\n\ntwo',
  },
  'a column': {
    doc: '::: grid\n::: col\non‸e\n:::\n::: col\ntwo\n:::\n:::',
    all: 'one',
  },
  'a stack': {
    doc: '::: stack\n::: item\non‸e\n:::\n::: item\ntwo\n:::\n:::',
    all: 'one',
  },
  'a step': {
    doc: '::: steps\n::: step title="First"\non‸e\n:::\n:::',
    all: 'one',
  },
  'a tab': {
    doc: '::: tabs\n::: tab title="First"\non‸e\n:::\n:::',
    all: 'one',
  },
  'an accordion panel': {
    doc: '::: accordion\n::: panel title="First"\non‸e\n:::\n:::',
    all: 'one',
  },
  'a slide': {
    doc: '::: slider\n::: slide\non‸e\n:::\n::: slide\ntwo\n:::\n:::',
    all: 'one',
  },
  'a table': {
    doc: '| a   | b |\n| --- | - |\n| on‸e | x |',
    all: 'one',
  },
  'a list': { doc: '- on‸e\n- two' },
  'a numbered list': { doc: '1. on‸e\n2. two' },
  'a task': { doc: '- [ ] on‸e\n- [x] two' },
  'a heading': { doc: '## on‸e' },
  'an embedded CSV file': { doc: '![[on‸e.csv]]' },
  'an embedded note': { doc: '![[on‸e]]' },
  'part of an embedded note': { doc: '![[on‸e#Two]]' },
  'an embedded drawing': { doc: '![[on‸e.excalidraw]]' },
  'an embedded map': { doc: '![[on‸e.geojson]]' },
  'an embedded PDF': { doc: '![[on‸e.pdf]]' },
  'an embedded video': { doc: '![[on‸e.mp4]]' },
  'an embedded recording': { doc: '![[on‸e.mp3]]' },
  'an embedded picture with a size': { doc: '![[on‸e.png|300]]' },
  'an embed in a quote': {
    doc: '> ![[on‸e.csv]]',
    all: '![[one.csv]]',
    pasted: '> ',
  },
  'an embed in a list': { doc: '- ![[on‸e.csv]]' },
  'an embed in a column': {
    doc: '::: grid\n::: col\n![[on‸e.csv]]\n:::\n:::',
    all: '![[one.csv]]',
  },
  'a link': { doc: '[on‸e](https://two.example)' },
  'a link to a note': { doc: '[[on‸e]]' },
  'a footnote': { doc: 'Text[^1]\n\n[^1]: on‸e' },
  'a picture': { doc: '![on‸e](two.png)' },
}

const cases = Object.entries(BLOCKS).map(([name, block]) => ({
  name,
  ...block,
}))
const isFirst = (doc: string) => doc.startsWith('---')
const inNote = (doc: string) =>
  isFirst(doc) ? `${doc}\n\nAfter` : `Before\n\n${doc}\n\nAfter`

describe.each(cases)('$name', ({ doc, all, outer, pasted = '' }) => {
  const note = inNote(doc)
  const plain = note.replace('‸', '')

  test('takes typing where the caret is', async () => {
    const view = await open(note)
    await userEvent.keyboard('xyz')
    expect(caret(view)).toBe(note.replace('‸', 'xyz‸'))
    await userEvent.keyboard('{Backspace}{Backspace}{Backspace}')
    expect(caret(view)).toBe(note)
  })

  test('Ctrl+A selects its text first, then the note', async () => {
    const view = await open(note)
    const steps = [all, outer, plain].filter((step) => step !== undefined)
    for (const step of steps) {
      await userEvent.keyboard('{Control>}a{/Control}')
      expect(selected(view)).toBe(step)
    }
  })

  if (all)
    test('typing over the selected text stays in the block', async () => {
      const view = await open(note)
      const before = kindAt(view, view.state.selection.main.head)
      await userEvent.keyboard('{Control>}a{/Control}')
      if (all.startsWith('<')) return
      await userEvent.keyboard('new')
      expect(text(view)).toBe(plain.replace(all, 'new'))
      expect(kindAt(view, view.state.selection.main.head)).toEqual(before)
    })

  test('Home then End stay inside its text', async () => {
    const view = await open(note)
    const before = kindAt(view, view.state.selection.main.head)
    await userEvent.keyboard('{Home}')
    expect(kindAt(view, view.state.selection.main.head)).toEqual(before)
    await userEvent.keyboard('{End}x')
    expect(kindAt(view, view.state.selection.main.head)).toEqual(before)
  })

  test('erasing past its first or last character leaves it whole', async () => {
    const count = (view: EditorView) =>
      Array.from({ length: view.state.doc.length + 1 }, (_, pos) =>
        kindAt(view, pos).join(),
      ).filter((kind, pos, kinds) => kind !== kinds[pos - 1]).length
    if (!all || all.startsWith('<')) return
    const view = await open(note)
    const before = count(view)
    const content = plain.indexOf(all)
    view.dispatch({ selection: { anchor: content } })
    await userEvent.keyboard('{Backspace}')
    if (!/^(?: {4}|>)/m.test(doc)) expect(count(view)).toBe(before)
    const end = text(view).indexOf(all) + all.length
    view.dispatch({ selection: { anchor: end } })
    await userEvent.keyboard('{Delete}')
    if (!/^(?: {4}|>)/m.test(doc)) expect(count(view)).toBe(before)
  })

  if (all && !doc.startsWith('|') && !isFirst(doc))
    test('a new line and pasted lines stay inside', async () => {
      const view = await open(note)
      const before = kindAt(view, view.state.selection.main.head)
      await userEvent.keyboard('{End}{Enter}x')
      const lineStart = view.state.doc.lineAt(
        view.state.selection.main.head,
      ).text
      expect(lineStart.endsWith(`${pasted}x`)).toBe(true)
      expect(kindAt(view, view.state.selection.main.head)).toEqual(before)
      paste(view, '1\n2')
      expect(text(view)).toContain(`x1\n${pasted}2`)
      expect(kindAt(view, view.state.selection.main.head)).toEqual(before)
    })

  test('the arrows walk through it both ways', async () => {
    const view = await open(note)
    const last = view.state.doc.length
    for (const [key, start, end] of [
      ['ArrowDown', 0, last],
      ['ArrowUp', last, 0],
    ] as const) {
      view.dispatch({ selection: { anchor: start } })
      let steps = 0
      const lines = view.state.doc.lines + 4
      while (view.state.selection.main.head !== end && steps++ < lines)
        await userEvent.keyboard(`{${key}}`)
      expect(view.state.selection.main.head).toBe(end)
      if (end === 0 && isFirst(doc)) return
    }
    expect(text(view)).toBe(plain)
  })
})

const CODE = cases.filter(({ name }) => /code|diagram|drawn|math/.test(name))

describe.each(CODE)('$name takes text as it is', ({ doc }) => {
  const note = inNote(doc)

  test('no formatting, note links or "/" menu', async () => {
    const view = await open(note)
    for (const id of ['bold', 'heading1', 'quote', 'link', 'divider'] as const)
      editCommands[id](view)
    expect(caret(view)).toBe(note)
    await userEvent.keyboard('{End}{Enter}/')
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect(document.querySelector('.cm-tooltip-autocomplete')).toBeNull()
    await userEvent.keyboard('{Backspace}[[[[')
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect(document.querySelector('.cm-tooltip-autocomplete')).toBeNull()
  })

  test('Tab indents at the caret', async () => {
    const view = await open(note)
    await userEvent.keyboard('{Tab}')
    expect(caret(view)).toMatch(/on {1,2}‸e/)
  })

  test('a dash does not start a list', async () => {
    const view = await open(note)
    await userEvent.keyboard('{End}{Enter}- x{Enter}y')
    const { doc: written, selection } = view.state
    expect(written.lineAt(selection.main.head).text).toMatch(/^[\s>]*y$/)
  })
})

test('a click on drawn text puts the caret on that word', async () => {
  for (const doc of [
    '> [!NOTE] Title\n> one\n> tar‸get',
    '```mermaid\ngraph TD\none-->tar‸get\n```',
    '```csv\na,b\none,tar‸get\n```',
    '<div>\none tar‸get\n</div>',
    '> | a | b |\n> | - | - |\n> | one | tar‸get |',
  ]) {
    const note = `Before\n\n${doc}`
    const view = await open(note.replace('‸', ''))
    const drawn = await expect
      .poll(() => view.dom.querySelector('.cm-live-block p')?.firstChild)
      .toBeTruthy()
      .then(() => view.dom.querySelector('.cm-live-block p')!.firstChild!)
    const at = drawn.textContent!.indexOf('target')
    const range = document.createRange()
    range.setStart(drawn, at + 2)
    range.setEnd(drawn, at + 3)
    const box = range.getBoundingClientRect()
    const options = {
      bubbles: true,
      cancelable: true,
      clientX: box.right,
      clientY: box.top + box.height / 2,
    }
    const target = drawn.parentElement!
    for (const type of ['mousedown', 'mouseup', 'click'])
      target.dispatchEvent(new MouseEvent(type, options))
    expect(caret(view)).toBe(note)
  }
})

test('selected code is not covered by the color of its block', async () => {
  const view = await open('```\non‸e\n```')
  const line = view.dom.querySelector('.cm-live-code')!
  expect(getComputedStyle(line).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  const layer = view.dom.querySelector('.cm-selectionLayer')!
  expect(Number(getComputedStyle(line, '::before').zIndex)).toBeLessThan(
    Number(getComputedStyle(layer).zIndex),
  )
})

describe('leaving a block at the edge of the note', () => {
  test.each([
    ['```\na\n```', '\n'],
    ['$$\na\n$$', '\n'],
    ['<div>\na\n</div>', '\n'],
    ['![[a.csv]]', '\n'],
    ['::: alert\na\n:::', '\n'],
    ['> a', '\n\n'],
    ['> [!NOTE] T\n> a', '\n\n'],
  ])('%j gets a line below and above', async (doc, gap) => {
    const below = await open(doc.replace(/a(?!.*a)/s, 'a‸'))
    below.dispatch({ selection: { anchor: doc.length } })
    await userEvent.keyboard('{ArrowDown}out')
    expect(caret(below)).toBe(`${doc}${gap}out‸`)
    const above = await open(`‸${doc}`)
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}out')
    expect(caret(above)).toBe(`out‸${gap}${doc}`)
  })

  test('a plain paragraph or a list adds nothing', async () => {
    for (const doc of ['text‸', '- item‸', '# title‸']) {
      const view = await open(doc)
      await userEvent.keyboard('{ArrowDown}')
      expect(caret(view)).toBe(doc)
    }
  })
})

describe('erasing around a code block', () => {
  test.each([
    ['```\na\n```\n‸', '{Backspace}', '```\na\n```‸'],
    ['```\na\n```\n‸b', '{Backspace}', '```\na‸\n```\nb'],
    ['a‸\n```\nb\n```', '{Delete}', 'a‸\n```\nb\n```'],
    ['```js\n‸\n```', '{Backspace}', '‸'],
    ['> ```js\n> a\n> ‸b\n> ```', '{Backspace}', '> ```js\n> a‸b\n> ```'],
    ['> ```js\n> a‸\n> b\n> ```', '{Delete}', '> ```js\n> a‸b\n> ```'],
  ])('%j, %s', async (before, key, after) => {
    const view = await open(before)
    await userEvent.keyboard(key)
    expect(caret(view)).toBe(after)
  })
})

describe('joining lines leaves no markers in the text', () => {
  test.each([
    ['- a‸\n- b', '{Delete}', '- a‸b'],
    ['- [ ] a‸\n- [x] b', '{Delete}', '- [ ] a‸b'],
    ['> a‸\n> b', '{Delete}', '> a‸b'],
    ['a‸\n## b', '{Delete}', 'a‸b'],
    ['‸\n- b', '{Delete}', '‸- b'],
    ['> a\n> ‸b', '{Backspace}', '> a‸b'],
    ['> [!NOTE] T\n> ‸b', '{Backspace}', '> [!NOTE] T\n> ‸b'],
    ['> > [!NOTE] T\n> > ‸b', '{Backspace}', '> > [!NOTE] T\n> > ‸b'],
  ])('%j, %s', async (before, key, after) => {
    const view = await open(before)
    await userEvent.keyboard(key)
    expect(caret(view)).toBe(after)
  })
})

describe('Home stops after the marker, then at the line', () => {
  test.each(['- ', '1. ', '- [ ] ', '> ', '## ', '> - '])(
    '%j',
    async (mark) => {
      const view = await open(`${mark}text‸`)
      await userEvent.keyboard('{Home}')
      expect(caret(view)).toBe(`${mark}‸text`)
      await userEvent.keyboard('{Home}')
      expect(caret(view)).toBe(`‸${mark}text`)
    },
  )
})

describe('Tab and Shift+Tab nest list items', () => {
  test.each([
    ['- a\n- b‸', '- a\n  - b‸'],
    ['1. a\n2. b‸', '1. a\n   1. b‸'],
    ['1. a\n   1. b\n2. c‸', '1. a\n   1. b\n   2. c‸'],
    ['- [ ] a\n- [ ] b‸', '- [ ] a\n  - [ ] b‸'],
    ['> - a\n> - b‸', '> - a\n>   - b‸'],
    ['- a\n- b‸\n  - c\n\n  text', '- a\n  - b‸\n    - c\n\n    text'],
    ['- a\n\t- b\n\t- c‸', '- a\n\t- b\n\t  - c‸'],
    ['1. a\n2. b\n3. c‸', '1. a\n2. b\n   1. c‸'],
  ])('%j', async (before, after) => {
    const view = await open(before)
    await userEvent.keyboard('{Tab}')
    expect(caret(view)).toBe(after)
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(caret(view)).toBe(before)
  })

  test('an item that Enter adds under one with a tab nests too', async () => {
    const view = await open('- a\n\t- b‸')
    await userEvent.keyboard('{Enter}c{Tab}')
    expect(caret(view)).toBe('- a\n\t- b\n      - c‸')
  })

  test('a number written with zeros is replaced whole', async () => {
    const view = await open('01. a\n02. b‸')
    await userEvent.keyboard('{Tab}')
    expect(caret(view)).toBe('01. a\n    1. b‸')
  })

  test('Shift+Tab in a quote takes one tab at a time', async () => {
    const view = await open('> x\n> \t\ta‸')
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(caret(view)).toBe('> x\n> \ta‸')
  })

  test.each(['```js‸\na\n```', '```js\na\n```‸'])(
    'Tab on a fence leaves it whole: %j',
    async (marked) => {
      const view = await open(marked)
      await userEvent.keyboard('{Tab}')
      expect(caret(view)).toBe(marked)
    },
  )

  test('the first item has nothing to nest under', async () => {
    const view = await open('- a‸\n- b')
    await userEvent.keyboard('{Tab}')
    expect(caret(view)).toBe('- a‸\n- b')
  })
})

test('Enter on an empty item ends the list', async () => {
  const view = await open('- a\n- b‸')
  await userEvent.keyboard('{Enter}{Enter}out')
  expect(caret(view)).toBe('- a\n- b\nout‸')
})

describe('typing a fence closes it', () => {
  test.each([
    ['', '```', '```‸\n```'],
    ['', '````', '````‸\n````'],
    ['', '~~~', '~~~‸\n~~~'],
    ['> ', '```', '> ```‸\n> ```'],
    ['- ', '```', '- ```‸\n  ```'],
    ['', '$$', '$$‸\n$$'],
  ])('after %j, %s', async (before, typed, after) => {
    const view = await open(`${before}‸`)
    await userEvent.keyboard(typed)
    expect(caret(view)).toBe(after)
  })
})

test.each([
  ['', '```js', '```js\n- x\n‸\n```'],
  ['> ', '```js', '> ```js\n> - x\n> ‸\n> ```'],
  ['- ', '```js', '- ```js\n  - x\n  ‸\n  ```'],
  ['> ', '$$', '> $$\n> - x\n> ‸\n> $$'],
])(
  'a block typed after %j, %s can be written right away',
  async (before, typed, after) => {
    const view = await open(`${before}‸`)
    await userEvent.keyboard(`${typed}{Enter}- x{Enter}`)
    expect(caret(view)).toBe(after)
  },
)

test.each(['> ```js\n> on‸e\n> two\n> ```', '    on‸e\n    two'])(
  'copied code leaves the markers of its lines behind: %j',
  async (doc) => {
    const view = await open(doc)
    await userEvent.keyboard('{Control>}a{/Control}')
    const clipboardData = new DataTransfer()
    view.contentDOM.dispatchEvent(
      new ClipboardEvent('copy', {
        clipboardData,
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(clipboardData.getData('text/plain')).toBe('one\ntwo')
  },
)

test('code copied from the start of a later line leaves its marker behind', async () => {
  const view = await open('> ```js\n> one\n> two\n> ```')
  const from = text(view).indexOf('> two')
  view.focus()
  view.dispatch({ selection: { anchor: from, head: from + 5 } })
  const clipboardData = new DataTransfer()
  view.contentDOM.dispatchEvent(
    new ClipboardEvent('copy', {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  )
  expect(clipboardData.getData('text/plain')).toBe('two')
})

test.each([
  ['> > ‸', '> a\n> b', '> > > a\n> > > b‸'],
  ['> > ‸', 'a\n> > b', '> > a\n> > b‸'],
  ['> ‸', 'a\nb\n', '> a\n> b\n> ‸'],
])('pasted into %j, %j stays in the quote', async (before, pasted, after) => {
  const view = await open(before)
  paste(view, pasted)
  expect(caret(view)).toBe(after)
})

test('lines pasted at two carets keep both', async () => {
  const view = await open('> a\n\n> b')
  view.focus()
  view.dispatch({
    selection: EditorSelection.create([
      EditorSelection.cursor(3),
      EditorSelection.cursor(8),
    ]),
  })
  paste(view, '1\n2\n3')
  expect(text(view)).toBe('> a1\n> 2\n> 3\n\n> b1\n> 2\n> 3')
  expect(view.state.selection.ranges.map(({ head }) => head)).toEqual([12, 26])
})

test('lines dropped into a quote are selected, where they landed', async () => {
  const view = await open('‸top\n\n> quote')
  const at = text(view).length
  const lines = '1\n2'
  view.dispatch({
    changes: { from: at, insert: lines },
    selection: { anchor: at, head: at + lines.length },
    userEvent: 'input.drop',
  })
  expect(selected(view)).toBe('1\n> 2')
})

test('code in a quote shows no quote marks until the caret is in it', async () => {
  const view = await open('‸Before\n\n> ```js\n> one\n> ```')
  const lines = () =>
    [...view.dom.querySelectorAll('.cm-live-code')].map(
      (line) => line.textContent,
    )
  expect(lines()).toEqual(['', 'one', ''])
  view.dispatch({ selection: { anchor: text(view).indexOf('one') } })
  expect(lines()).toEqual(['```js', '> one', '> ```'])
})

test('bold over a whole note leaves its code alone', async () => {
  const code = '```\na\n```\n\n$$\nb\n$$'
  const view = await open(`one‸\n\n${code}\n\ntwo`)
  view.dispatch({ selection: { anchor: 0, head: view.state.doc.length } })
  editCommands.bold(view)
  expect(text(view)).toBe(`**one**\n\n${code}\n\n**two**`)
})

test.each([
  ['the whole note', 0, 21],
  ['its marker and text', 0, 11],
  ['nothing, before the marker', 0, 0],
])(
  'lines pasted over %s of a note that starts with a quote stay out of the quote',
  async (_, anchor, head) => {
    const view = await open('> Old quote\n\nOld text')
    view.focus()
    view.dispatch({ selection: { anchor, head } })
    paste(view, '# Plan\n\nFirst')
    expect(text(view)).toMatch(/^# Plan\n\nFirst/)
  },
)

test('a locked note is not changed by any of the keys', async () => {
  for (const { doc } of cases) {
    const view = await open(inNote(doc), true)
    const before = text(view)
    for (const key of ['Enter', 'Tab', 'Backspace', 'Delete'])
      await userEvent.keyboard(`{${key}}`)
    view.dispatch({ selection: { anchor: before.length } })
    await userEvent.keyboard('{ArrowDown}')
    paste(view, 'a\nb')
    expect(text(view)).toBe(before)
  }
})
