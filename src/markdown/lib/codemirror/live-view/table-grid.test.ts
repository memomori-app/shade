import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { undo } from '@codemirror/commands'
import { EditorState, StateEffect } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { vimKeys } from '@memomori-app/shade/code/lib/codemirror/vim-keys'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import { editCommands } from '@memomori-app/shade/markdown/lib/codemirror/edit-commands'
import {
  insertBlock,
  insertEmbed,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { tableTools } from '@memomori-app/shade/markdown/lib/table-tools'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dom.parentElement?.remove()
    view.destroy()
  }
})

const HUTS = '| Hut | Beds |\n| --- | --- |\n| Berliner | 350 |\n| Greizer |  |'

function setup(
  doc: string,
  { readOnly = false, vim = false, width = 600 } = {},
) {
  const parent = document.createElement('div')
  parent.style.width = `${width}px`
  document.body.appendChild(parent)
  const openLink = vi.fn()
  const draw = vi.fn((el: HTMLElement, source: string) => {
    el.textContent = `drawn ${source}`
  })
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        vimKeys(vim),
        createMarkdownSetup(
          { readOnly },
          { extensions: liveView({ draw, openLink }) },
        ),
      ],
    }),
  })
  views.push(view)
  return { view, draw, openLink }
}

const cellEl = (view: EditorView, row: number, column: number) =>
  view.dom
    .querySelectorAll('.cm-live-row')
    [row]!.querySelectorAll('.cm-live-cell')[column]!

const shown = (view: EditorView) =>
  [...view.dom.querySelectorAll('.cm-live-row')].map((row) =>
    [...row.querySelectorAll('.cm-live-cell')].map((cell) =>
      cell.textContent!.trim(),
    ),
  )

const doc = (view: EditorView) => view.state.doc.toString()

function marked(view: EditorView) {
  const { head } = view.state.selection.main
  return `${view.state.sliceDoc(0, head)}^${view.state.sliceDoc(head)}`
}

function caretAt(view: EditorView, text: string, after = 0) {
  view.focus()
  view.dispatch({ selection: { anchor: doc(view).indexOf(text) + after } })
}

const type = (text: string) =>
  userEvent.keyboard(text.replaceAll('[', '[[').replaceAll('{', '{{'))
const press = (keys: string) => userEvent.keyboard(keys)

test('typing in a cell keeps every other cell drawn as a table', async () => {
  const { view } = setup(`intro\n\n${HUTS}\n`)
  await userEvent.click(cellEl(view, 2, 1))
  await type('80')
  expect(doc(view)).toContain('| Greizer | 80 |')
  expect(shown(view)).toEqual([
    ['Hut', 'Beds'],
    ['Berliner', '350'],
    ['Greizer', '80'],
  ])
  expect(view.dom.innerText).not.toContain('|')
})

test('Tab walks the cells and adds a row after the last one', async () => {
  const { view } = setup(HUTS)
  caretAt(view, '350')
  await press('{Tab}')
  expect(marked(view)).toContain('| Greizer^ |')
  await press('{Tab}{Tab}')
  await type('Olperer')
  expect(doc(view)).toBe(`${HUTS}\n| Olperer |  |`)
  await press('{Shift>}{Tab}{/Shift}{Shift>}{Tab}{/Shift}')
  expect(marked(view)).toContain('| Greizer^ |')
})

test('Enter goes down a column, adds a row at the end, and leaves from an empty row', async () => {
  const { view } = setup(HUTS)
  caretAt(view, 'Beds')
  await press('{Enter}')
  expect(marked(view)).toContain('| 350^ |')
  await press('{Enter}{Enter}')
  expect(marked(view)).toBe(`${HUTS}\n|  | ^ |`)
  await press('{Enter}')
  await type('after')
  expect(doc(view)).toBe(`${HUTS}\n\nafter`)
})

test('arrows cross from cell to cell and out of the table, past the hidden rule', async () => {
  const { view } = setup(`above\n${HUTS}\nbelow`)
  caretAt(view, 'Hut', 3)
  await press('{ArrowRight}')
  expect(marked(view)).toContain('| ^Beds')
  await press('{ArrowDown}')
  expect(marked(view)).toContain('| ^350')
  await press('{ArrowUp}{ArrowUp}')
  expect(marked(view)).toMatch(/^above\^/)
  caretAt(view, '350', 3)
  await press('{ArrowDown}{ArrowDown}')
  expect(marked(view)).toMatch(/\|\n[below]*\^/)
})

test('an arrow makes room below a table that ends the note', async () => {
  const { view } = setup(HUTS)
  caretAt(view, 'Greizer')
  await press('{ArrowDown}')
  await type('after')
  expect(doc(view)).toBe(`${HUTS}\n\nafter`)
})

test('Backspace at the start of a cell and Delete at its end leave the table whole', async () => {
  const { view } = setup(HUTS)
  caretAt(view, '350')
  await press('{Backspace}')
  caretAt(view, '350', 3)
  await press('{Delete}')
  expect(doc(view)).toBe(HUTS)
})

test('deleting a selection across cells empties them and keeps the pipes', async () => {
  const { view } = setup(HUTS)
  view.focus()
  view.dispatch({
    selection: {
      anchor: HUTS.indexOf('liner'),
      head: HUTS.indexOf('Greizer') + 4,
    },
  })
  await press('{Backspace}')
  expect(doc(view)).toBe(
    '| Hut | Beds |\n| --- | --- |\n| Ber |  |\n| zer |  |',
  )
  undo(view)
  expect(doc(view)).toBe(HUTS)
})

test('a typed pipe is escaped in the source and shown bare', async () => {
  const { view } = setup(HUTS)
  caretAt(view, 'Greizer', 7)
  await type(' | x')
  expect(doc(view)).toContain('| Greizer \\| x |')
  expect(shown(view)[2]).toEqual(['Greizer | x', ''])
  caretAt(view, ' x')
  await press('{Backspace}')
  expect(doc(view)).toContain('| Greizer  x |')
})

test('a wikilink alias keeps its pipe, and an escaped one opens without the backslash', () => {
  const { view, openLink } = setup(
    'a\n\n| L |\n| --- |\n| [[plan\\|Our plan]] |',
  )
  const link = view.dom.querySelector<HTMLElement>(
    '.cm-live-cell .cm-live-link',
  )!
  expect(link.textContent).toBe('Our plan')
  link.click()
  expect(openLink).toHaveBeenCalledWith('[[plan|Our plan]]', expect.anything())
})

test('pasted lines stay in their cell', () => {
  const { view } = setup(HUTS)
  caretAt(view, '350', 3)
  const clipboardData = new DataTransfer()
  clipboardData.setData('text/plain', 'one\ntwo|three\n')
  view.contentDOM.dispatchEvent(
    new ClipboardEvent('paste', {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  )
  expect(doc(view)).toContain('| 350one<br>two\\|three |')
})

test('Shift+Enter breaks the line inside a cell', async () => {
  const { view } = setup(HUTS)
  caretAt(view, '350', 3)
  await press('{Shift>}{Enter}{/Shift}')
  await type('x')
  expect(doc(view)).toContain('| 350<br>x |')
  expect(cellEl(view, 1, 1).querySelector('br')).not.toBeNull()
})

test('a table typed by hand turns into a grid once the caret leaves its rule', async () => {
  const { view } = setup('')
  view.focus()
  await type('| a | b |')
  await press('{Enter}')
  await type('| --- | --- |')
  expect(shown(view)).toEqual([])
  await press('{Enter}')
  await type('| 1 | 2 |')
  await press('{Enter}')
  await type('| 3 | 4 |')
  expect(doc(view)).toBe('| a | b |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |')
  expect(shown(view)).toHaveLength(3)
})

test('text typed right below a table does not become a row', async () => {
  const { view } = setup(`${HUTS}\n\nend`)
  caretAt(view, '\n\nend', 1)
  await type('hi')
  expect(doc(view)).toBe(`${HUTS}\n\nhi\n\nend`)
})

test('a short row shows its missing cells, and clicking one fills the row', async () => {
  const { view } = setup('| a | b | c |\n| --- | --- | --- |\n| 1 |')
  expect(shown(view)[1]).toEqual(['1', '', ''])
  await userEvent.click(cellEl(view, 1, 2))
  await type('3')
  expect(doc(view)).toMatch(/\n\| 1 \| {2}\| 3 \|$/)
})

test('a click low in a wrapped cell lands on that line, not on the first', async () => {
  const { view } = setup(
    `| a | b |\n| --- | --- |\n| 1 | first ${'word '.repeat(40)}last |`,
    { width: 300 },
  )
  const cell = cellEl(view, 1, 1)
  const { height } = cell.getBoundingClientRect()
  await userEvent.click(cell, { position: { x: 20, y: height - 18 } })
  const { head } = view.state.selection.main
  expect(head).toBeGreaterThan(doc(view).indexOf('first') + 100)
})

test('bold on a selection across cells marks each cell by itself', () => {
  const { view } = setup(HUTS)
  view.focus()
  view.dispatch({
    selection: {
      anchor: HUTS.indexOf('Berliner'),
      head: HUTS.indexOf('350') + 3,
    },
  })
  editCommands.bold(view)
  expect(doc(view)).toContain('| **Berliner** | **350** |')
})

test('block formats leave a table alone, and inserted blocks go below it', () => {
  const { view } = setup(`${HUTS}\n\nend`)
  caretAt(view, '350')
  editCommands.heading1(view)
  editCommands.quote(view)
  expect(doc(view)).toBe(`${HUTS}\n\nend`)
  insertBlock(view, '# New')
  expect(doc(view)).toBe(`${HUTS}\n\n# New\n\nend`)
})

test('a cell with HTML is drawn until the caret enters it', async () => {
  const { view, draw } = setup(
    'intro\n\n| a |\n| --- |\n| <kbd>Tab</kbd> key |',
  )
  expect(draw).toHaveBeenCalledWith(
    expect.anything(),
    '<kbd>Tab</kbd> key',
    'inline',
    0,
  )
  caretAt(view, 'Tab')
  await vi.waitFor(
    () => expect(shown(view)[1]).toEqual(['<kbd>Tab</kbd> key']),
    { interval: 1 },
  )
})

const { insertRowAbove, moveRowDown, deleteRow } = tableTools
const { insertColumnLeft, moveColumnRight, alignRight, deleteColumn } =
  tableTools

test.each([
  [insertRowAbove, '| H | B |\n| --- | :-: |\n|  |  |\n| 1 | 2 |\n| 3 | 4 |'],
  [moveRowDown, '| H | B |\n| --- | :-: |\n| 3 | 4 |\n| 1 | 2 |'],
  [deleteRow, '| H | B |\n| --- | :-: |\n| 3 | 4 |'],
  [
    insertColumnLeft,
    '|  | H | B |\n| --- | --- | :-: |\n|  | 1 | 2 |\n|  | 3 | 4 |',
  ],
  [moveColumnRight, '| B | H |\n| :-: | --- |\n| 2 | 1 |\n| 4 | 3 |'],
  [alignRight, '| H | B |\n| --: | :-: |\n| 1 | 2 |\n| 3 | 4 |'],
  [deleteColumn, '| B |\n| :-: |\n| 2 |\n| 4 |'],
])('$label rewrites the source', ({ run }, expected) => {
  const { view } = setup('| H | B |\n| --- | :-: |\n| 1 | 2 |\n| 3 | 4 |')
  caretAt(view, '1')
  run(view)
  expect(doc(view)).toBe(expected)
  undo(view)
  expect(doc(view)).toBe('| H | B |\n| --- | :-: |\n| 1 | 2 |\n| 3 | 4 |')
})

test('deleting the header promotes the first row, since a table needs one', () => {
  const { view } = setup(HUTS)
  caretAt(view, 'Hut')
  deleteRow.run(view)
  expect(doc(view)).toBe('| Berliner | 350 |\n| --- | --- |\n| Greizer |  |')
})

const control = (view: EditorView, label: string) =>
  view.dom.querySelector<HTMLElement>(`[aria-label="${label}"]`)!

const isShown = (view: EditorView) =>
  control(view, 'Table').checkVisibility({ visibilityProperty: true })

test('the bar adds and deletes beside the caret, and counts the table', async () => {
  const { view } = setup(`intro\n\n${HUTS}\n\nend`)
  const bar = control(view, 'Table')
  expect(isShown(view)).toBe(false)
  await userEvent.click(cellEl(view, 1, 0))
  expect(bar.textContent).toBe('3 rows2 columns')
  await userEvent.click(control(view, 'Add column'))
  await type('new')
  expect(shown(view)[1]).toEqual(['Berliner', 'new', '350'])
  await userEvent.click(control(view, 'Add row'))
  await type('mid')
  expect(shown(view)[2]).toEqual(['', 'mid', ''])
  expect(bar.textContent).toBe('4 rows3 columns')
  await userEvent.click(control(view, 'Delete row'))
  await userEvent.click(control(view, 'Delete column'))
  expect(doc(view)).toBe(`intro\n\n${HUTS}\n\nend`)
  await userEvent.click(control(view, 'Delete table'))
  expect(doc(view)).toBe('intro\n\n\n\nend')
  await expect.poll(() => isShown(view)).toBe(false)
})

test('the last row and column can only go with the whole table', async () => {
  const { view } = setup('intro\n\n| a |\n| --- |')
  await userEvent.click(cellEl(view, 0, 0))
  expect(control(view, 'Delete row')).toHaveProperty('disabled', true)
  expect(control(view, 'Delete column')).toHaveProperty('disabled', true)
})

test.each([
  ['at the start of a note', HUTS, 0],
  ['below text', `intro\n\n${HUTS}`, 0],
  ['in a long table', `${HUTS}${'\n| a | b |'.repeat(40)}`, 20],
  ['at the top of a long table', `${HUTS}${'\n| a | b |'.repeat(40)}`, 0],
])(
  'the bar stays on screen and off the row being edited %s',
  async (_name, text, row) => {
    const { view } = setup(text)
    const parent = view.dom.parentElement!
    parent.style.height = '300px'
    view.dom.style.height = '100%'
    await userEvent.click(cellEl(view, row, 0))
    await expect.poll(() => isShown(view)).toBe(true)
    await vi.waitFor(() => {
      const bar = control(view, 'Table').getBoundingClientRect()
      const edited = cellEl(view, row, 0).getBoundingClientRect()
      const area = parent.getBoundingClientRect()
      expect(bar.top).toBeGreaterThanOrEqual(area.top)
      expect(bar.bottom).toBeLessThanOrEqual(area.bottom)
      expect(bar.bottom <= edited.top || bar.top >= edited.bottom).toBe(true)
    })
  },
)

test('the bar stays clear of a header that covers the top of the note', async () => {
  const { view } = setup(`${HUTS}${'\n| a | b |'.repeat(40)}`)
  view.dom.parentElement!.style.height = '300px'
  view.dom.style.height = '100%'
  view.dispatch({
    effects: StateEffect.appendConfig.of(
      EditorView.scrollMargins.of(() => ({ top: 60 })),
    ),
  })
  await userEvent.click(cellEl(view, 20, 0))
  await vi.waitFor(() => {
    expect(isShown(view)).toBe(true)
    expect(control(view, 'Table').getBoundingClientRect().top).toBeGreaterThan(
      view.dom.getBoundingClientRect().top + 60,
    )
  })
})

test('a locked note shows the table without controls and takes no edits', async () => {
  const { view } = setup(HUTS, { readOnly: true })
  await userEvent.click(cellEl(view, 1, 1))
  expect(isShown(view)).toBe(false)
  deleteRow.run(view)
  expect(doc(view)).toBe(HUTS)
})

test('Vim deletes and opens rows, and moves over the hidden rule both ways', async () => {
  const { view } = setup(HUTS, { vim: true })
  caretAt(view, 'Hut')
  await press('j')
  expect(marked(view)).toMatch(/\| \^?Berliner/)
  await press('k')
  expect(view.state.doc.lineAt(view.state.selection.main.head).number).toBe(1)
  await press('jdd')
  expect(doc(view)).not.toContain('Berliner')
  await press('onew{Escape}')
  expect(doc(view)).toContain('| Greizer |  |\n| new |  |')
})

test('the drawn caret sits right after the text, not at the edge of the cell', async () => {
  const { view } = setup('| a | much wider |\n| --- | --- |\n| b | c |')
  caretAt(view, '| c', 2)
  await type('x')
  await press('{End}')
  const caret = () =>
    view.dom.querySelector('.cm-cursor-primary')!.getBoundingClientRect()
  const text = document.createRange()
  text.selectNodeContents(cellEl(view, 1, 1))
  await vi.waitFor(
    () =>
      expect(
        Math.abs(caret().left - text.getBoundingClientRect().right),
      ).toBeLessThan(3),
    { interval: 1 },
  )
})

test('moving into a cell out of sight scrolls the table and not the note', async () => {
  const columns = Array.from({ length: 14 }, (_, i) => `Column ${i}`)
  const { view } = setup(
    `intro\n\n| ${columns.join(' | ')} |\n|${'---|'.repeat(14)}\n|${' x |'.repeat(14)}`,
    { width: 300 },
  )
  caretAt(view, 'x')
  await press('{Tab}{Tab}{Tab}{Tab}{Tab}{Tab}')
  const table = view.dom.querySelector('.cm-live-table-scroll')!
  await vi.waitFor(() => expect(table.scrollLeft).toBeGreaterThan(0), {
    interval: 1,
  })
  const { left, right } = cellEl(view, 1, 6).getBoundingClientRect()
  const shownTable = table.getBoundingClientRect()
  expect(left).toBeGreaterThanOrEqual(shownTable.left)
  expect(right).toBeLessThanOrEqual(shownTable.right)
  expect(view.scrollDOM.scrollLeft).toBe(0)
})

test('input-method text started right below a table gets a line of its own', () => {
  const { view } = setup(`${HUTS}\n`)
  view.focus()
  view.dispatch({ selection: { anchor: HUTS.length + 1 } })
  view.contentDOM.dispatchEvent(new CompositionEvent('compositionstart'))
  expect(marked(view)).toBe(`${HUTS}\n\n^`)
})

test('typing in a cell holding a single space keeps a space on both sides', async () => {
  const { view } = setup('| Hut | Beds |\n| --- | --- |\n| Greizer | |')
  await userEvent.click(cellEl(view, 1, 1))
  await type('80')
  expect(doc(view)).toContain('\n| Greizer | 80 |')
})

test.each(['$x$', ':tada:', '![[hut.png]]', '![[hut.png|120]]', '<b>x</b>'])(
  'a cell holding only %s stays a cell of its own',
  (source) => {
    const { view, draw } = setup(
      `| A | B | C |\n| --- | --- | --- |\n| a | ${source} | c |`,
    )
    const cells = view.dom
      .querySelectorAll('.cm-live-row')[1]!
      .querySelectorAll('.cm-live-cell')
    expect(cells).toHaveLength(3)
    expect(cells[2]!.textContent).toBe('c')
    if (source !== ':tada:') {
      expect(cells[1]!.textContent).toBe(`drawn ${source}`)
      expect(draw).toHaveBeenCalled()
    }
  },
)

test('an embed goes into the cell, and onto its own line outside a table', () => {
  const { view } = setup(`${HUTS}\n\nbelow`)
  caretAt(view, '350', 3)
  insertEmbed(view)
  expect(marked(view)).toContain('| 350![[^]] |')
  caretAt(view, 'below')
  insertEmbed(view)
  expect(marked(view)).toMatch(/\nbelow\n!\[\[\^\]\]$/)
  view.dispatch({
    selection: {
      anchor: doc(view).indexOf('below'),
      head: doc(view).indexOf('below') + 5,
    },
  })
  insertEmbed(view)
  expect(doc(view)).toContain('![[below]]')
})

test('text dropped anywhere in an empty cell keeps a space on both sides', () => {
  const { view } = setup(HUTS)
  const from = doc(view).length - 1
  view.dispatch({
    changes: { from, insert: '![[hut.png]]' },
    userEvent: 'input.drop',
  })
  expect(doc(view)).toContain('| Greizer | ![[hut.png]] |')
})

test('an escaped pipe in an embed still sets its size', () => {
  const { view, draw } = setup(
    '| A | B |\n| --- | --- |\n| a | ![[hut.png\\|120]] |',
  )
  expect(draw.mock.calls.map(([, source]) => source)).toEqual([
    '![[hut.png|120]]',
  ])
  expect(shown(view)[1]).toHaveLength(2)
})

test('a typed character leaves the caret after it, even if the browser reports it before', () => {
  const { view } = setup(HUTS)
  caretAt(view, '350', 3)
  const { head } = view.state.selection.main
  view.dispatch({
    changes: { from: head, insert: '4' },
    selection: { anchor: head },
    userEvent: 'input.type',
  })
  expect(marked(view)).toContain('| 3504^ |')
})

const FULL =
  '| Hut | Beds | Notes |\n| --- | :-: | --- |\n| Berliner | 164 | **Book** |\n| Greizer | 72 | Cash |'

function copied(view: EditorView, from: string, to: string) {
  const doc = view.state.doc.toString()
  view.focus()
  view.dispatch({
    selection: { anchor: doc.indexOf(from), head: doc.indexOf(to) + to.length },
  })
  const clipboardData = new DataTransfer()
  view.contentDOM.dispatchEvent(
    new ClipboardEvent('copy', {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  )
  return clipboardData.getData('text/plain')
}

function pasteAt(view: EditorView, at: string, text: string, html = '') {
  view.focus()
  view.dispatch({
    selection: { anchor: view.state.doc.toString().indexOf(at) },
  })
  const clipboardData = new DataTransfer()
  clipboardData.setData('text/plain', text)
  if (html) clipboardData.setData('text/html', html)
  view.contentDOM.dispatchEvent(
    new ClipboardEvent('paste', {
      clipboardData,
      bubbles: true,
      cancelable: true,
    }),
  )
  return view.state.doc.toString()
}

test('copies cells as a table', () => {
  const { view } = setup(FULL)
  expect(copied(view, 'Berliner', 'Berliner')).toBe('Berliner')
  expect(copied(view, 'Berliner', '164')).toBe(
    '| Berliner | 164 |\n| --- | --- |',
  )
  expect(copied(view, 'Berliner', '72')).toBe(
    '| Berliner | 164 |\n| --- | --- |\n| Greizer | 72 |',
  )
  expect(copied(view, 'Hut', 'Cash')).toBe(FULL)
})

test('pastes copied cells into cells, in one undo step', () => {
  const { view } = setup(FULL)
  const row = copied(view, 'Berliner', '**Book**')
  expect(pasteAt(view, 'Greizer', row)).toBe(
    FULL.replace('| Greizer | 72 | Cash |', '| Berliner | 164 | **Book** |'),
  )
  undo(view)
  expect(view.state.doc.toString()).toBe(FULL)
})

test('adds the rows and columns a pasted spreadsheet needs', () => {
  const { view } = setup(HUTS)
  expect(pasteAt(view, '350', 'a|b\t1\r\nc\t2\r\nd\t3\r\n')).toBe(
    '| Hut | Beds |  |\n| --- | --- | --- |\n| Berliner | a\\|b | 1 |\n| Greizer | c | 2 |\n|  | d | 3 |',
  )
})

test('pastes a spreadsheet column down a column', () => {
  const { view } = setup(HUTS)
  const html =
    '<style>td{color:red}</style><table><tr><td>1</td></tr><tr><td>2<br>3</td></tr></table>'
  expect(pasteAt(view, '350', '1\n"2\n3"', html)).toBe(
    HUTS.replace('350', '1').replace('|  |', '| 2<br>3 |'),
  )
})

test('keeps other pasted text in the cell', () => {
  const { view } = setup(HUTS)
  expect(pasteAt(view, '350', 'one\ntwo')).toBe(
    HUTS.replace('350', 'one<br>two350'),
  )
  const page = '<p>one</p><table><tr><td>two</td><td>x</td></tr></table>'
  expect(pasteAt(view, 'Berliner', 'Page', page)).toContain('| PageBerliner |')
})

const pickedText = (view: EditorView) =>
  [...view.dom.querySelectorAll('.cm-live-cell-picked')].map(
    (cell) => cell.textContent,
  )

function pick(view: EditorView, from: string, to: string) {
  view.focus()
  view.dispatch({
    selection: {
      anchor: doc(view).indexOf(from),
      head: doc(view).indexOf(to) + to.length,
    },
  })
}

test('dragging down a column picks only that column, and Delete clears only it', async () => {
  const { view } = setup(FULL)
  await userEvent.dragAndDrop(cellEl(view, 1, 1), cellEl(view, 2, 1))
  expect(pickedText(view)).toEqual(['164', '72'])
  await press('{Delete}')
  expect(doc(view)).toBe(FULL.replace('164', '').replace('72', ''))
  undo(view)
  expect(doc(view)).toBe(FULL)
})

test('dragging down and to the left picks the block between both cells', async () => {
  const { view } = setup(FULL)
  await userEvent.dragAndDrop(cellEl(view, 1, 1), cellEl(view, 2, 0))
  expect(pickedText(view)).toEqual(['Berliner', '164', 'Greizer', '72'])
  await type('x')
  expect(doc(view)).toBe(
    FULL.replace('Berliner', 'x')
      .replace('164', '')
      .replace('Greizer', '')
      .replace('72', ''),
  )
  expect(marked(view)).toContain('| x^ |')
})

test('Shift and arrows grow and shrink the block a cell at a time', async () => {
  const { view } = setup(FULL)
  caretAt(view, '164', 1)
  await press('{Shift>}{ArrowDown}{/Shift}')
  expect(pickedText(view)).toEqual(['164', '72'])
  await press('{Shift>}{ArrowRight}{/Shift}')
  expect(pickedText(view)).toEqual(['164', 'Book', '72', 'Cash'])
  await press('{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}')
  expect(pickedText(view)).toEqual(['Berliner', '164', 'Greizer', '72'])
  await press('{Shift>}{ArrowRight}{ArrowUp}{/Shift}')
  expect(pickedText(view)).toEqual([])
  expect(
    view.state.sliceDoc(
      view.state.selection.main.from,
      view.state.selection.main.to,
    ),
  ).toBe('164')
})

test('bold and links go around each cell of the block, which stays picked', () => {
  const { view } = setup(FULL)
  pick(view, '164', '72')
  editCommands.bold(view)
  expect(doc(view)).toBe(FULL.replace('164', '**164**').replace('72', '**72**'))
  expect(pickedText(view)).toHaveLength(2)
  editCommands.bold(view)
  expect(doc(view)).toBe(FULL)
  editCommands.wikilink(view)
  expect(doc(view)).toBe(FULL.replace('164', '[[164]]').replace('72', '[[72]]'))
})

const GRID = '| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |\n| 5 | 6 |'

test('row and column actions take every row or column of the block', () => {
  const { view } = setup(GRID)
  const run = (tool: { run: (view: EditorView) => void }, expected: string) => {
    pick(view, '1', '4')
    tool.run(view)
    expect(doc(view)).toBe(expected)
  }
  run(moveRowDown, '| A | B |\n| --- | --- |\n| 5 | 6 |\n| 1 | 2 |\n| 3 | 4 |')
  expect(pickedText(view)).toEqual(['1', '2', '3', '4'])
  undo(view)
  run(deleteRow, '| A | B |\n| --- | --- |\n| 5 | 6 |')
  undo(view)
  run(alignRight, GRID.replace('| --- | --- |', '| --: | --: |'))
  undo(view)
  run(deleteColumn, '')
})

test('a right-click moves the caret to its cell but keeps a block it lands in', async () => {
  const { view } = setup(`intro\n\n${FULL}`)
  const targets: boolean[] = []
  view.dom.addEventListener('contextmenu', (event) => {
    event.preventDefault()
    targets.push(view.dom.contains(event.target as Node))
  })
  await userEvent.click(cellEl(view, 2, 0), { button: 'right' })
  expect(marked(view)).toContain('| Greizer^ |')
  await userEvent.dragAndDrop(cellEl(view, 1, 1), cellEl(view, 2, 1))
  await userEvent.click(cellEl(view, 1, 1), { button: 'right' })
  expect(pickedText(view)).toEqual(['164', '72'])
  await userEvent.click(cellEl(view, 1, 2), { button: 'right' })
  expect(pickedText(view)).toEqual([])
  expect(targets).toEqual([true, true, true])
  await userEvent.click(view.contentDOM.querySelector('.cm-line')!, {
    button: 'right',
  })
  expect(view.state.selection.main.head).toBeLessThanOrEqual(5)
})

test('selected text in a wrapped cell is highlighted inside that cell only', async () => {
  const words = 'some words that wrap '.repeat(6).trim()
  const { view } = setup(
    `intro\n\n| A | B | C |\n| --- | --- | --- |\n| one<br>two | ${words} | ${words} |`,
    { width: 500 },
  )
  const highlights = () =>
    [...view.dom.querySelectorAll('.cm-selectionBackground')].filter((el) =>
      el.checkVisibility(),
    )
  for (const [column, from, to] of [
    [0, 'ne<br>', 'two'],
    [1, 'words', 'wrap some words that wrap some words'],
  ] as const) {
    pick(view, from, to)
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    const lines = highlights().map((el) => el.getBoundingClientRect())
    expect(lines.length).toBeGreaterThan(1)
    const cell = cellEl(view, 1, column).getBoundingClientRect()
    for (const [index, line] of lines.entries()) {
      expect(line.left).toBeGreaterThanOrEqual(cell.left)
      expect(line.right).toBeLessThanOrEqual(cell.right)
      expect(line.top).toBeGreaterThanOrEqual(cell.top)
      expect(line.bottom).toBeLessThanOrEqual(cell.bottom)
      if (index > 0) expect(line.top).toBeCloseTo(lines[index - 1]!.bottom, 0)
    }
    expect(new Set(lines.slice(0, -1).map((line) => line.right)).size).toBe(1)
  }
  view.dispatch({ selection: { anchor: 0, head: 5 } })
  await vi.waitFor(() => expect(highlights()).toHaveLength(1), { interval: 1 })
})

test.each([
  '![Hut](hut.png){width=280}',
  '![Hut](hut.png){width=160 style="border-radius:8px"}',
])('%s in a cell is drawn with its attributes', (source) => {
  const { view, draw } = setup(`| A | B |\n| --- | --- |\n| ${source} | b |`)
  expect(draw.mock.calls.map(([, drawn]) => drawn)).toEqual([source])
  expect(shown(view)[1]).toEqual([`drawn ${source}`, 'b'])
})

const WIDE_ROW = Array.from({ length: 12 }, (_, i) => `column${i}`)
const WIDE = `| ${WIDE_ROW.join(' | ')} |\n|${' --- |'.repeat(12)}\n| ${WIDE_ROW.join(' | ')} |`

test('a caret scrolled out of a wide table comes back once it leaves the table', async () => {
  const { view } = setup(`${WIDE}\n\nbelow`, { width: 300 })
  caretAt(view, 'column0', 1)
  const cursors = view.dom.querySelector('.cm-cursorLayer')!
  const scroller = view.dom.querySelector('.cm-live-table-scroll')!
  scroller.scrollLeft = scroller.scrollWidth
  await vi.waitFor(() => expect(cursors.checkVisibility()).toBe(false), {
    interval: 1,
  })
  caretAt(view, 'below')
  expect(cursors.checkVisibility()).toBe(true)
})

test('deleting from one table into the next clears cells and keeps both tables', () => {
  const second = '| C | D |\n| --- | --- |\n| 77 | 6 |'
  const { view } = setup(`${HUTS}\n\nbetween\n\n${second}`)
  pick(view, '350', '77')
  view.dispatch(view.state.replaceSelection(''), { userEvent: 'delete' })
  expect(doc(view)).toBe(
    `${HUTS.replace('350', '').replace('Greizer', '')}\n\n|  |  |\n| --- | --- |\n|  | 6 |`,
  )
})

test('deleting up to the start of the next table leaves that table alone', () => {
  const second = '| C | D |\n| --- | --- |\n| 5 | 6 |'
  const { view } = setup(`${HUTS}\n\nbetween\n\n${second}`)
  const from = doc(view).indexOf('Greizer')
  view.dispatch({
    changes: { from, to: doc(view).indexOf(second) },
    userEvent: 'delete',
  })
  expect(doc(view).endsWith(`\n\n${second}`)).toBe(true)
})

test('Control-click on a Mac picks the cell for its menu and does not start a drag', async () => {
  const platform = vi
    .spyOn(navigator, 'platform', 'get')
    .mockReturnValue('MacIntel')
  const { view } = setup(`${FULL}\n\n**bold** after`)
  caretAt(view, 'Hut')
  const press = (target: Element) => {
    const { left, top, height } = target.getBoundingClientRect()
    target.dispatchEvent(
      new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
        clientX: left + 2,
        clientY: top + height / 2,
      }),
    )
  }
  press(cellEl(view, 2, 0))
  expect(marked(view)).toContain('| Greizer^ |')
  caretAt(view, 'bold', 1)
  await vi.waitFor(
    () => expect(view.contentDOM.textContent).toContain('**bold**'),
    { interval: 1 },
  )
  platform.mockRestore()
})

test('a click beside a row stays in that row when the browser reports the end of its line', async () => {
  const { view } = setup(
    '| Hut | Where |\n| --- | --- |\n| Berliner | Zillertal     |\n| Greizer | Floitengrund |',
  )
  const pos = view.state.doc.line(3).to
  vi.spyOn(view, 'posAtCoords').mockReturnValue(pos)
  vi.spyOn(view, 'posAndSideAtCoords').mockReturnValue({ pos, assoc: -1 })
  const row = cellEl(view, 1, 1).getBoundingClientRect()
  const scroller = view.dom.querySelector('.cm-live-table-scroll')!
  const { left, top } = scroller.getBoundingClientRect()
  await userEvent.click(scroller, {
    position: {
      x: row.right - left + 60,
      y: row.top + row.height / 2 - top,
    },
  })
  expect(marked(view)).toContain('Zillertal^')
})

test.each(['Home', 'End'])(
  '%s pressed twice stays in its cell',
  async (key) => {
    const { view } = setup(FULL)
    caretAt(view, 'Berliner', 3)
    await press(`{${key}}{${key}}`)
    expect(marked(view)).toContain(
      key === 'Home' ? '| ^Berliner' : 'Berliner^ |',
    )
  },
)

test('bold in an empty cell with one space puts the caret between the marks', () => {
  const { view } = setup('| Hut | Beds |\n| --- | --- |\n| Greizer | |')
  caretAt(view, 'Greizer', 10)
  editCommands.bold(view)
  expect(marked(view)).toContain('**^**')
})

test('a bracket closed in an empty cell with one space keeps the caret inside', () => {
  const { view } = setup('| Hut | Beds |\n| --- | --- |\n| Greizer | |')
  caretAt(view, 'Greizer', 10)
  const { head } = view.state.selection.main
  view.dispatch({
    changes: { from: head, insert: '()' },
    selection: { anchor: head + 1 },
    userEvent: 'input.type',
  })
  expect(marked(view)).toContain('(^)')
})

test('a wikilink alias holding a pipe shows whole', () => {
  const { view } = setup('| A |\n| --- |\n| [[page\\|a\\|b]] |')
  expect(shown(view)[1]).toEqual(['a|b'])
})

test('a picture in a cell adds no space above or below itself', () => {
  const { view, draw } = setup(
    '| Hut | Photo |\n| --- | --- |\n| Berliner | ![Hut](hut.png) |',
  )
  const drawn = view.dom.querySelector<HTMLElement>(
    '.cm-live-cell .cm-live-drawn',
  )!
  expect(draw).toHaveBeenCalled()
  drawn.innerHTML =
    '<div class="charon"><p><img alt="" style="display: block; width: 60px; height: 90px"></p></div>'
  const style = document.createElement('style')
  style.textContent = '.charon img { margin-block: 32px }'
  view.dom.parentElement!.append(style)

  const cell = cellEl(view, 1, 1)
  const { paddingTop, paddingBottom } = getComputedStyle(cell)
  expect(cell.getBoundingClientRect().height).toBeCloseTo(
    90 + parseFloat(paddingTop) + parseFloat(paddingBottom),
    0,
  )
})
