import { afterEach, expect, test, vi } from 'vitest'
import { cdp, userEvent } from 'vitest/browser'
import { deleteLine, undo } from '@codemirror/commands'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import type { Containers } from '@memomori-app/charon/containers'
import { escapeHtml } from '@memomori-app/charon/html'
import { createRenderer } from '@memomori-app/charon/parser'
import '../../../../../test-styles.css'
import { framesDrawn } from '@memomori-app/shade/core/test-fixtures/frames'
import { formatEditorDocument } from '@memomori-app/shade/code/lib/codemirror/format'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import { blockInsertion } from '@memomori-app/shade/markdown/lib/codemirror/file-drop-line'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  addPart,
  deletePart,
  insertLayout,
  layoutPlace,
  movePart,
  setOption,
  withOption,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-edits'
import {
  liveLayouts,
  partsOf,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dom.parentElement?.remove()
    view.destroy()
  }
})

const GRID = `before

::: grid
::: col
left one

left two
:::
::: col
right one
:::
:::

after`

type Setup = { readOnly?: boolean; caret?: string; containers?: Containers }

async function setup(
  doc: string,
  { readOnly = false, caret = '', containers }: Setup = {},
) {
  const { render } = createRenderer({ containers })
  const parent = document.createElement('div')
  parent.style.width = '700px'
  document.body.append(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: doc.replace('|', ''),
      extensions: createMarkdownSetup(
        { readOnly, lineWrapping: true },
        {
          containers,
          extensions: [
            liveView({
              containers,
              draw: drawHtml((source) => render(source, { sourceLines: true })),
              openLink: () => {},
            }),
          ],
        },
      ),
    }),
  })
  views.push(view)
  await vi.waitFor(() => {
    for (const el of parent.querySelectorAll('.cm-live-slot-drawn'))
      expect(el.querySelector('.charon')).not.toBeNull()
  })
  const at = doc.indexOf('|')
  if (at >= 0 || caret) {
    view.focus()
    view.dispatch({
      selection: { anchor: caret ? doc.indexOf(caret) : at },
      userEvent: 'select',
    })
  }
  return view
}

const text = (view: EditorView) => view.state.doc.toString()

function marked(view: EditorView) {
  const { head } = view.state.selection.main
  return `${text(view).slice(0, head)}|${text(view).slice(head)}`
}

const line = (view: EditorView) =>
  view.state.doc.lineAt(view.state.selection.main.head).text

const press = (keys: string) => userEvent.keyboard(keys)

function clickOn(view: EditorView, words: string, from = 0) {
  const walker = document.createTreeWalker(view.dom, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.textContent!.indexOf(words)
    if (at < 0 || !node.parentElement!.checkVisibility()) continue
    const range = document.createRange()
    range.setStart(node, at + from)
    range.setEnd(node, at + from + 1)
    const box = range.getBoundingClientRect()
    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      detail: 1,
      clientX: box.left + 1,
      clientY: box.top + box.height / 2,
    }
    for (const type of ['mousedown', 'mouseup', 'click'])
      document
        .elementFromPoint(init.clientX, init.clientY)!
        .dispatchEvent(new MouseEvent(type, init))
    return
  }
  throw new Error(`No ${words}`)
}

const height = (view: EditorView) => view.contentDOM.offsetHeight

test('a layout is drawn in its final shape until it is clicked, and then too', async () => {
  const view = await setup(GRID)
  const columns = () =>
    [...view.dom.querySelectorAll('.layout-col')].map((el) =>
      el.getBoundingClientRect(),
    )
  const before = columns()
  const tall = height(view)
  expect(before[1]!.left).toBeGreaterThan(before[0]!.right)
  clickOn(view, 'right one', 5)
  expect(marked(view)).toContain('right| one')
  expect(columns()).toEqual(before)
  expect(height(view)).toBe(tall)
  await press('X')
  expect(line(view)).toBe('rightX one')
  const caret = view.coordsAtPos(view.state.selection.main.head)!
  expect(caret.left).toBeGreaterThan(before[1]!.left)
  expect(caret.top).toBeLessThan(before[1]!.bottom)
})

test('the arrow keys enter, cross and leave a layout by what is on screen', async () => {
  const view = await setup(GRID, { caret: 'before' })
  await press('{ArrowDown}{ArrowDown}')
  expect(line(view)).toBe('left one')
  await press('{ArrowDown}{ArrowDown}')
  expect(line(view)).toBe('left two')
  await press('{End}{ArrowRight}')
  expect(marked(view)).toContain('|right one')
  await press('{ArrowLeft}')
  expect(marked(view)).toContain('left two|')
  await press('{ArrowDown}{ArrowDown}')
  expect(line(view)).toBe('after')
  await press('{ArrowUp}{ArrowUp}')
  expect(line(view)).toBe('left two')
  await press('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}')
  expect(line(view)).toBe('before')
})

test('the caret can leave a layout that starts or ends the note', async () => {
  const doc = '::: grid\n::: col\none\n:::\n:::'
  const view = await setup(doc, { caret: 'one' })
  await press('{ArrowUp}')
  expect(marked(view)).toBe(`|\n${doc}`)
  await press('{ArrowDown}{ArrowDown}')
  expect(marked(view)).toBe(`\n${doc}\n|`)
})

test('no key can join a part with the lines that hold it', async () => {
  const view = await setup(GRID, { caret: 'left one' })
  await press('{Backspace}')
  expect(text(view)).toBe(GRID)
  view.dispatch({ selection: { anchor: GRID.indexOf('left two') + 8 } })
  await press('{Delete}')
  expect(text(view)).toBe(GRID)
  view.dispatch({ selection: { anchor: GRID.indexOf('right one') + 9 } })
  deleteLine(view)
  expect(text(view)).toBe(GRID.replace('right one', ''))
  await press('ok')
  expect(line(view)).toBe('ok')
})

test('Backspace in an empty part removes it, and the last one removes the layout', async () => {
  const view = await setup(
    'a\n\n::: grid\n::: col\none\n:::\n::: col\n|\n:::\n:::\n\nz',
  )
  await press('{Backspace}')
  expect(marked(view)).toBe('a\n\n::: grid\n::: col\none|\n:::\n:::\n\nz')
  await press('{Backspace}{Backspace}{Backspace}')
  expect(marked(view)).toBe('a\n\n::: grid\n::: col\n|\n:::\n:::\n\nz')
  await press('{Backspace}')
  expect(marked(view)).toBe('a\n\n|\n\nz')
})

test('a selection that leaves a layout takes the whole layout', async () => {
  const view = await setup(GRID, { caret: 'left one' })
  view.dispatch({
    selection: { anchor: GRID.indexOf('left one'), head: GRID.length },
    userEvent: 'select',
  })
  const { from, to } = view.state.selection.main
  expect([from, to]).toEqual([GRID.indexOf('::: grid'), GRID.length])
  await press('{Backspace}')
  expect(text(view)).toBe('before\n\n')
})

test('Select all takes the part first and then the note', async () => {
  const view = await setup(GRID, { caret: 'left one' })
  await press('{Control>}a{/Control}')
  const { from, to } = view.state.selection.main
  expect(view.state.sliceDoc(from, to)).toBe('left one\n\nleft two')
  await press('{Control>}a{/Control}')
  expect(view.state.selection.main.to).toBe(GRID.length)
})

test('typing a block name and Enter makes the block', async () => {
  const view = await setup('a\n\n|', {})
  await press('::: tabs{Enter}')
  expect(marked(view)).toBe(
    'a\n\n::: tabs\n::: tab title="Tab 1"\nText|\n:::\n::: tab title="Tab 2"\nText\n:::\n::: tab title="Tab 3"\nText\n:::\n:::',
  )
  await press('hello')
  expect(view.dom.querySelector('[role=tablist]')).not.toBeNull()
  expect(line(view)).toBe('hello')
})

test('a layout typed by hand is drawn once the caret leaves its lines', async () => {
  const view = await setup('::: grid x="true"\n::: col\none\n:::\n|\n')
  await press(':::')
  expect(view.dom.querySelector('.cm-live-layout')).toBeNull()
  await press('{Enter}')
  expect(view.dom.querySelector('.cm-live-layout')).not.toBeNull()
})

test('parts are added, moved and deleted with the caret in place', async () => {
  const view = await setup(GRID, { caret: 'right one' })
  addPart(view)
  await press('new')
  expect(text(view)).toContain('right one\n:::\n::: col\nnew\n:::\n:::')
  movePart(view, -1)
  expect(text(view)).toContain('new\n:::\n::: col\nright one')
  expect(marked(view)).toContain('new|')
  deletePart(view)
  expect(text(view)).toBe(GRID)
  expect(line(view)).toBe('right one')
  undo(view)
  expect(text(view)).toContain('new')
})

test('a hidden tab opens when the caret goes into it, and a tab click moves the caret', async () => {
  const doc =
    '::: tabs\n::: tab title="A"\nfirst\n:::\n::: tab title="B"\nsecond\n:::\n:::'
  const view = await setup(doc, { caret: 'first' })
  view.dispatch({ selection: { anchor: doc.indexOf('second') } })
  const tabs = () =>
    [...view.dom.querySelectorAll('[role=tab]')].map((tab) =>
      tab.getAttribute('aria-selected'),
    )
  expect(tabs()).toEqual(['false', 'true'])
  view.dom.querySelector<HTMLElement>('[role=tab]')!.click()
  expect(tabs()).toEqual(['true', 'false'])
  expect(marked(view)).toContain('first|')
  view.dom.querySelectorAll<HTMLElement>('[role=tab]')[1]!.click()
  await press('!')
  expect(text(view)).toContain('second!')
})

test('a title is edited in place', async () => {
  const view = await setup('::: steps\n::: step title="Pack"\nbag\n:::\n:::\n')
  clickOn(view, 'Pack', 3)
  await press('{End} "it"{Enter}')
  expect(text(view)).toContain('::: step title="Pack \\"it\\""\nbag')
  expect(marked(view)).toContain('|bag')
  expect(view.dom.querySelector('.layout-title')!.textContent).toBe('Pack "it"')
})

test('selecting all in a title stays in the title', async () => {
  const view = await setup(
    '::: steps\n::: step title="Step 1"\nbag\n:::\n:::\n',
  )
  clickOn(view, 'Step 1', 3)
  await press('{Control>}a{/Control}Pack{Enter}')
  expect(text(view)).toContain('::: step title="Pack"\nbag')
})

test('an unknown option is named above its block, and a click shows it in the text', async () => {
  const view = await setup('top\n\n::: grid\n::: col spam="2"\na\n:::\n:::')
  const warning = view.dom.querySelector<HTMLElement>(
    '.cm-live-layout-warning',
  )!
  expect(warning.textContent).toBe(
    'col has no option “spam”. It takes span, align.',
  )
  warning.click()
  expect(line(view)).toBe('::: col spam="2"')
  await vi.waitFor(() =>
    expect(view.dom.querySelector('.cm-layout-unknown')!.textContent).toBe(
      'spam',
    ),
  )
  view.dispatch({
    changes: {
      from: text(view).indexOf('spam'),
      to: text(view).indexOf('spam') + 4,
      insert: 'span',
    },
  })
  await vi.waitFor(() =>
    expect(view.dom.querySelector('.cm-layout-unknown')).toBeNull(),
  )
})

test('an unknown option is underlined after one without its value', async () => {
  const view = await setup(
    'top\n\n::: steps\n::: step title bad="1"\na\n:::\n:::',
  )
  view.dom.querySelector<HTMLElement>('.cm-live-layout-warning')!.click()
  await vi.waitFor(() =>
    expect(view.dom.querySelector('.cm-layout-unknown')).not.toBeNull(),
  )
})

test('a title typed without title="" is kept when one is added', async () => {
  const view = await setup('top\n\n::: steps\n::: step Best title\na\n:::\n:::')
  expect(view.dom.querySelector('.layout-title')).toBeNull()
  expect(
    view.dom.querySelector('.cm-live-layout-warning')!.textContent,
  ).toContain('step has no option “best”')
  const { layouts } = view.state.facet(liveLayouts)
  const step = partsOf(layouts[0]!.node)[0]!
  setOption(view, step, 'title', 'Pack')
  expect(text(view)).toContain('::: step Best title title="Pack"')
})

const OWN: Containers = {
  recipe: {
    part: {
      name: 'stage',
      draw: ({ options }) => ({
        tag: 'section',
        before: `<b data-toggle="done">${options.done ? 'yes' : 'no'}</b><h3 data-option="title">${escapeHtml(options.title ?? 'Stage')}</h3><div class="body">`,
        after: '</div>',
      }),
    },
  },
  grid: null,
}

test('a block of the app is drawn and edited like the built-in ones', async () => {
  const view = await setup(
    '::: recipe\n::: stage\nrice|\n:::\n:::\n\n::: grid\nnot drawn\n:::',
    { containers: OWN },
  )
  expect(view.dom.querySelectorAll('.cm-live-layout')).toHaveLength(1)
  expect(view.dom.querySelector('section .body .cm-live-slot')).not.toBeNull()
  await press('{Control>}{Enter}{/Control}wash')
  expect(text(view)).toContain('rice\n:::\n::: stage\nwash\n:::\n:::')
  clickOn(view, 'Stage')
  await press('Rinse{Enter}')
  expect(text(view)).toContain('::: stage title="Rinse"\nrice')
  view.dom.querySelector<HTMLElement>('[data-toggle]')!.click()
  expect(text(view)).toContain('::: stage title="Rinse" done="true"\nrice')
  expect(view.dom.querySelector('[data-toggle]')!.textContent).toBe('yes')
})

test('a click on a mark finishes the step, and one on a box ticks the task', async () => {
  const doc = '::: steps\n::: step\n- [ ] one\n- [ ] two\n:::\n:::\n'
  const view = await setup(doc)
  view.dom.querySelector<HTMLElement>('.layout-mark')!.click()
  expect(text(view)).toContain('::: step done="true"\n')
  view.dom.querySelector<HTMLElement>('.layout-mark')!.click()
  expect(text(view)).toBe(doc)
  const box = view.dom
    .querySelectorAll('.layout-step input')[1]!
    .getBoundingClientRect()
  const at = { clientX: box.left + 5, clientY: box.top + 5 }
  document
    .elementFromPoint(at.clientX, at.clientY)!
    .dispatchEvent(new MouseEvent('mousedown', { bubbles: true, ...at }))
  expect(text(view)).toContain('- [x] two')
})

test('an empty part without a line takes the caret', async () => {
  const view = await setup('::: grid\n::: col\n:::\n::: col\nb\n:::\n:::')
  const slot = view.dom.querySelector('.cm-live-slot')!
  const { left, top } = slot.getBoundingClientRect()
  slot.dispatchEvent(
    new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      clientX: left + 5,
      clientY: top + 5,
    }),
  )
  await press('hi')
  expect(text(view)).toBe('::: grid\n::: col\nhi\n:::\n::: col\nb\n:::\n:::')
})

test('a locked note draws layouts and never opens them', async () => {
  const view = await setup(GRID, { readOnly: true })
  clickOn(view, 'left one')
  expect(view.dom.querySelector('.cm-live-hole')).toBeNull()
  expect(view.dom.querySelectorAll('.layout-col')).toHaveLength(2)
})

test('an unclosed layout stays text', async () => {
  const view = await setup('::: grid\n::: col\none\n:::\n\ntext')
  expect(view.dom.querySelector('.cm-live-layout')).toBeNull()
})

test('drawn embeds of other parts stay in place while one part changes', async () => {
  const view = await setup(GRID, { caret: 'left one' })
  const other = view.dom.querySelectorAll('.layout-col')[1]!
  const kept = other.querySelector('p')
  await press('a{Enter}{Enter}b')
  expect(view.dom.querySelectorAll('.layout-col')[1]!.querySelector('p')).toBe(
    kept,
  )
})

test('a nested layout is edited in the innermost part', async () => {
  const doc =
    '::: grid\n::: col\n::: tabs\n::: tab title="T"\ndeep\n:::\n:::\n:::\n::: col\nb\n:::\n:::'
  const view = await setup(doc)
  clickOn(view, 'deep', 2)
  await press('X')
  expect(text(view)).toContain('deXep')
  expect(layoutPlace(view.state)?.block.name).toBe('tabs')
})

test('inserting a layout keeps blank lines around it', async () => {
  const view = await setup('one|\ntwo')
  insertLayout(view, 'grid')
  expect(marked(view)).toBe(
    'one\n\n::: grid\n::: col\nColumn 1|\n:::\n::: col\nColumn 2\n:::\n::: col\nColumn 3\n:::\n:::\n\ntwo',
  )
})

test.each([
  ['stack', 'Item 1'],
  ['slider', 'Slide 1'],
  ['steps', 'Text'],
  ['accordion', 'Text'],
  ['spoiler', 'Text'],
  ['alert', 'Text'],
])('typing in a new %s replaces its first text', async (block, first) => {
  const view = await setup('|')
  insertLayout(view, block)
  const before = text(view)
  expect(before).toContain(`\n${first}\n`)
  await press('Milk')
  expect(text(view)).toBe(before.replace(`\n${first}\n`, '\nMilk\n'))
})

test('typing in an added part replaces its first text', async () => {
  const view = await setup(GRID, { caret: 'right' })
  addPart(view)
  expect(text(view)).toContain('::: col\nColumn 3\n:::')
  await press('Milk')
  expect(text(view)).toContain('::: col\nMilk\n:::')
})

test('an option is added, replaced and removed, and braces go', () => {
  expect(withOption('::: grid', 'col', '3')).toBe('::: grid col="3"')
  expect(withOption('::: step title="a b" done="true"', 'done', null)).toBe(
    '::: step title="a b"',
  )
  expect(withOption('  ::: tab title="A"', 'title', 'B "c"')).toBe(
    '  ::: tab title="B \\"c\\""',
  )
  expect(withOption('::: grid gap="small"', 'gap', null)).toBe('::: grid')
  expect(withOption('::: grid {gap=small}', 'gap', null)).toBe('::: grid')
  expect(withOption('::: step {title="a {b}" done}', 'done', null)).toBe(
    '::: step title="a {b}"',
  )
  expect(withOption('::: tab Food', 'title', 'Food')).toBe(
    '::: tab Food title="Food"',
  )
})

test('Format writes the options of a layout without braces', async () => {
  const view = await setup(
    '::: steps\n::: step {title=A done}\none\n:::\n:::\n',
  )
  await formatEditorDocument(view)
  expect(text(view)).toContain('::: step title="A" done="true"\n')
})

test('alerts and spoilers are edited in place', async () => {
  const doc = 'top\n\n::: alert\nnote\n:::\n\n::: spoiler title="Who?"\nme\n:::'
  const view = await setup(doc)
  expect(view.dom.querySelector('blockquote.callout-info')).not.toBeNull()
  clickOn(view, 'note', 2)
  await press('X')
  expect(text(view)).toContain('::: alert\nnoXte\n:::')
  const spoiler = view.dom.querySelector('details')!
  expect(spoiler.open).toBe(false)
  spoiler.querySelector<HTMLElement>('summary')!.click()
  await vi.waitFor(() => clickOn(view, 'me', 1))
  await press('X')
  expect(text(view)).toContain('::: spoiler title="Who?"\nmXe\n:::')
})

test('a layout longer than the screen keeps its place and its shape', async () => {
  const column = (name: string) =>
    Array.from(
      { length: 60 },
      (_, at) => `${name} ${at} with enough words to wrap in half of the page`,
    ).join('\n\n')
  const view = await setup(
    `top\n\n::: grid\n::: col\n${column('left')}\n:::\n::: col\n${column('right')}\n:::\n:::\n\n${column('after')}`,
  )
  view.dom.style.height = '500px'
  await framesDrawn()
  const scroll = async (top: number) => {
    view.scrollDOM.scrollTop = top
    await new Promise((done) => setTimeout(done, 150))
    await framesDrawn()
  }
  const topOf = (words: string) => {
    const el = [...view.dom.querySelectorAll('p, .cm-line')].find((el) =>
      el.textContent.startsWith(words),
    )
    return Math.round(el!.getBoundingClientRect().top)
  }
  await scroll(2400)
  const at = Math.ceil((2400 - 56) / 84) + 1
  const [left, right] = [`left ${at} `, `right ${at} `]
  const before = topOf(left)
  expect(topOf(right)).toBe(before)
  clickOn(view, right, 3)
  await scroll(view.scrollDOM.scrollTop)
  expect([topOf(left), topOf(right)]).toEqual([before, before])
  await press('X')
  expect(line(view)).toMatch(/^rigXht/)
  await scroll(view.scrollDOM.scrollTop + 1500)
  expect(topOf(`left ${at + 18} `)).toBe(topOf(`right ${at + 18} `))
  await scroll(view.scrollDOM.scrollTop - 1500)
  clickOn(view, left, 3)
  await scroll(view.scrollDOM.scrollTop)
  expect([topOf(left), topOf(`rigXht ${at} `)]).toEqual([before, before])
  view.dispatch({ selection: { anchor: 0 } })
  await scroll(view.scrollDOM.scrollTop)
  expect([topOf(left), topOf(`rigXht ${at} `)]).toEqual([before, before])
})

test('scrolling to a place in a closed tab opens the tab', async () => {
  const doc = `top\n\n::: tabs\n::: tab title="A"\none\n:::\n::: tab title="B"\ntwo\n:::\n:::`
  const view = await setup(doc, { readOnly: true })
  view.dispatch({ effects: EditorView.scrollIntoView(doc.indexOf('two')) })
  const two = [...view.dom.querySelectorAll('.layout-tab')][1]!
  await vi.waitFor(() => expect(two.checkVisibility()).toBe(true))
  const at = view.coordsAtPos(doc.indexOf('two'))!
  const { top } = two.querySelector('.cm-live-slot')!.getBoundingClientRect()
  expect(at.top).toBeCloseTo(top, 0)
})

type Input = {
  send: (
    method: 'Input.imeSetComposition' | 'Input.insertText',
    params: object,
  ) => Promise<unknown>
}

async function compose(...steps: string[]) {
  const input = cdp() as unknown as Input
  for (const text of steps)
    await input.send('Input.imeSetComposition', {
      text,
      selectionStart: text.length,
      selectionEnd: text.length,
    })
  await input.send('Input.insertText', { text: steps.at(-1) })
}

test.each([
  ['an empty column', '::: grid\n::: col\n|\n:::\n:::'],
  ['an empty line above text', '::: grid\n::: col\n|\nmore\n:::\n:::'],
  ['a filled step', '::: steps\n::: step title="A"\nword|\n:::\n:::'],
  ['an empty alert', '::: alert\n|\n:::'],
])('an input method can compose Japanese in %s', async (_, doc) => {
  const view = await setup(doc)
  await compose('n', 'に', 'にほん', '日本')
  await vi.waitFor(() =>
    expect(view.state.doc.toString()).toBe(doc.replace('|', '日本')),
  )
})

const LONG = `::: grid\n::: col\n${Array.from({ length: 300 }, (_, i) => `line ${i}`).join('\n\n')}\n:::\n:::`

test('selecting text far down a long layout scrolls to it', async () => {
  const view = await setup(LONG)
  view.dom.style.height = '500px'
  view.requestMeasure()
  view.focus()
  const anchor = LONG.indexOf('line 200')
  view.dispatch({ selection: { anchor }, scrollIntoView: true })
  await vi.waitFor(() => {
    const box = view.scrollDOM.getBoundingClientRect()
    const caret = view.coordsAtPos(anchor)!
    expect(caret.top).toBeGreaterThanOrEqual(box.top)
    expect(caret.bottom).toBeLessThanOrEqual(box.bottom)
  })
  await compose('n', 'に', '日本')
  await vi.waitFor(() =>
    expect(view.state.doc.toString()).toContain('日本line 200'),
  )
})

test('a file dropped below the last line of a column stays in that column', async () => {
  const view = await setup(GRID, { caret: 'left two' })
  const end = GRID.indexOf('left two') + 'left two\n'.length
  view.dispatch({
    changes: blockInsertion(view.state, end, '![[a.png]]'),
    userEvent: 'input.paste',
  })
  expect(view.state.doc.toString()).toBe(
    GRID.replace('left two', 'left two\n\n![[a.png]]'),
  )
})
