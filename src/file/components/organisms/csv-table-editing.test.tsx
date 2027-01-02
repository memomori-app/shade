import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { page, userEvent } from 'vitest/browser'
import { describe, expect, test } from 'vitest'
import '../../../../test-styles.css'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'
import { useTextEditor } from '@memomori-app/shade/file/test-fixtures/use-text-editor'

const PEAKS = 'peak,height\nFuji,3776\nKita,3193\n'

function setup(doc: string) {
  let shown = doc
  let change: (next: (text: string) => string) => void
  function Host() {
    const { text, editor, setText } = useTextEditor(doc)
    shown = text
    change = (next) => act(() => setText(next))
    return (
      <div style={{ height: 300, display: 'flex', flexDirection: 'column' }}>
        <CsvTable content={text} delimiter="," editor={editor} />
      </div>
    )
  }
  render(<Host />)
  return {
    text: () => shown,
    changeElsewhere: (next: (text: string) => string) => change(next),
  }
}

const cell = (row: number, column: number) =>
  document.querySelector<HTMLTableCellElement>(
    `tr[aria-rowindex="${row + 1}"] > :nth-child(${column + 2})`,
  )!

const click = (row: number, column: number) =>
  userEvent.click(cell(row, column), { position: { x: 12, y: 12 } })

const picked = () =>
  [...document.querySelectorAll('td[aria-selected]')].map(
    (cell) => cell.textContent,
  )

const tableScroller = () =>
  screen.getByRole('grid').closest<HTMLElement>('.overflow-auto')!

const WIDE = [
  Array.from({ length: 20 }, (_, column) => `column ${column}`).join(),
  ...Array.from({ length: 100 }, (_, row) =>
    Array.from({ length: 20 }, (_, column) => `${row}:${column}`).join(),
  ),
].join('\n')

const VERY_WIDE = Array.from({ length: 4 }, (_, row) =>
  Array.from({ length: 200 }, (_, column) => `${row}:${column}`).join(),
).join('\n')

const cellAt = (row: number, column: number) =>
  document.querySelector(
    `tr[aria-rowindex="${row + 1}"] > [aria-colindex="${column + 2}"]`,
  )

function mouse(
  type: 'mouseDown' | 'mouseMove',
  target: Element,
  x: number,
  y: number,
) {
  fireEvent[type](target, { buttons: 1, clientX: x, clientY: y })
}

const focused = () => document.activeElement as HTMLTextAreaElement

const place = () => focused().getAttribute('aria-label')

async function choose(menu: string, item: string) {
  await userEvent.click(page.getByRole('menuitem', { name: menu }))
  await userEvent.click(page.getByRole('menuitem', { name: item }))
}

function clipboard(type: 'copy' | 'cut' | 'paste', data = new DataTransfer()) {
  fireEvent(
    focused(),
    new ClipboardEvent(type, {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    }),
  )
  return data
}

// The 3D tests draw without a graphics card and leave other pages few frames.
const SLOW_FRAMES = { timeout: 10_000 }

describe('editing a CSV table', () => {
  const addOku = (text: string) => text.replace('Fuji', 'Oku,3190\nFuji')

  test('Tab stays in its row when a row is added above it elsewhere', async () => {
    const { text, changeElsewhere } = setup(PEAKS)
    await click(2, 0)
    await userEvent.keyboard('{End}!')
    changeElsewhere(addOku)
    await userEvent.keyboard('{Tab}{End}9')
    expect(place()).toBe('height, row 3')
    expect(text()).toBe('peak,height\nOku,3190\nFuji,3776\nKita!,31939\n')
  })

  test('an idle cell keeps its row and caret when rows above it change elsewhere', async () => {
    const { changeElsewhere } = setup(PEAKS)
    await click(2, 0)
    await userEvent.keyboard('{Home}{ArrowRight}')
    changeElsewhere(addOku)
    expect(place()).toBe('peak, row 3')
    expect(focused().selectionStart).toBe(1)
    changeElsewhere((text) => text.replace('Oku,3190\n', ''))
    expect(place()).toBe('peak, row 2')
    focused().blur()
    changeElsewhere(addOku)
    expect(document.activeElement).toBe(document.body)
  })

  test('a sorted table drops its selection when rows are added elsewhere', async () => {
    const { changeElsewhere } = setup(PEAKS)
    await userEvent.click(page.getByRole('button', { name: 'Sort by height' }))
    await click(2, 0)
    changeElsewhere(addOku)
    expect(document.querySelector('td textarea')).toBeNull()
  })

  test('typing writes only that cell, and undo and redo follow each cell', async () => {
    const { text } = setup(PEAKS)
    await click(1, 1)
    await userEvent.keyboard('{End}m{Tab}{End}!')
    expect(text()).toBe('peak,height\nFuji,3776m\nKita!,3193\n')
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(text()).toBe('peak,height\nFuji,3776m\nKita,3193\n')
    expect(focused().value).toBe('Kita')
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(text()).toBe(PEAKS)
    await userEvent.keyboard('{Control>}{Shift>}z{/Shift}{/Control}')
    expect(text()).toBe('peak,height\nFuji,3776m\nKita,3193\n')
  })

  test('keys walk the cells, and Tab and Enter add a row at the end', async () => {
    const { text } = setup(PEAKS)
    await click(0, 0)
    expect(place()).toBe('Header, column 1')
    await userEvent.keyboard('{ArrowDown}{Tab}')
    expect(place()).toBe('height, row 1')
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Home}{ArrowLeft}{Enter}')
    expect(place()).toBe('peak, row 2')
    await userEvent.keyboard('{End}{ArrowRight}{Tab}')
    expect(place()).toBe('peak, row 3')
    expect(text()).toBe(`${PEAKS.trimEnd()}\n,\n`)
    await userEvent.keyboard('{Enter}')
    expect(text()).toBe(PEAKS)
  })

  test('Shift+Enter breaks the line inside a cell', async () => {
    const { text } = setup(PEAKS)
    await click(1, 0)
    await userEvent.keyboard('{End}{Shift>}{Enter}{/Shift}san')
    expect(text()).toBe('peak,height\n"Fuji\nsan",3776\nKita,3193\n')
  })

  test('an edit lands on the shown row while sorted, and the rows hold still', async () => {
    const { text } = setup(PEAKS)
    await userEvent.click(page.getByRole('button', { name: 'Sort by height' }))
    expect(cell(1, 0).textContent).toContain('Kita')
    await click(1, 1)
    await userEvent.keyboard('{Control>}a{/Control}9999{Enter}')
    expect(text()).toBe('peak,height\nFuji,3776\nKita,9999\n')
    expect(cell(1, 0).textContent).toContain('Kita')
    await userEvent.click(cell(1, 0), { button: 'right' })
    await choose('Row', 'Add row below')
    expect(place()).toBe('peak, row 2')
    await userEvent.keyboard('Aino')
    expect(text()).toBe('peak,height\nFuji,3776\nKita,9999\nAino,\n')
    expect(cell(3, 0).textContent).toContain('Fuji')
  })

  test('deleting a row while sorted removes the shown one and keeps the order', async () => {
    const { text } = setup('n\n1\n4\n3\n2\n')
    await userEvent.click(page.getByRole('button', { name: 'Sort by n' }))
    await userEvent.click(cell(2, 0), { button: 'right' })
    await choose('Row', 'Delete row')
    expect(text()).toBe('n\n1\n4\n3\n')
    expect([1, 2, 3].map((row) => cell(row, 0).innerText)).toEqual([
      '1',
      '3',
      '4',
    ])
  })

  test('moving a column takes its cells and its width along', async () => {
    const { text } = setup(PEAKS)
    const { width } = cell(0, 0).getBoundingClientRect()
    await userEvent.click(cell(1, 0), { button: 'right' })
    await choose('Column', 'Move column right')
    expect(text()).toBe('height,peak\n3776,Fuji\n3193,Kita\n')
    expect(place()).toBe('peak, row 1')
    expect(cell(0, 1).getBoundingClientRect().width).toBe(width)
  })

  test('the menu adds, moves and deletes rows and columns', async () => {
    const { text } = setup(PEAKS)
    await userEvent.click(cell(1, 0), { button: 'right' })
    await choose('Row', 'Move row down')
    expect(text()).toBe('peak,height\nKita,3193\nFuji,3776\n')
    await userEvent.click(cell(2, 0), { button: 'right' })
    await choose('Column', 'Add column right')
    await userEvent.keyboard('x')
    expect(text()).toBe('peak,,height\nKita,,3193\nFuji,x,3776\n')
    await userEvent.click(cell(1, 1), { button: 'right' })
    await choose('Column', 'Delete column')
    await userEvent.click(cell(1, 1), { button: 'right' })
    await choose('Row', 'Delete row')
    expect(text()).toBe('peak,height\nFuji,3776\n')
  })

  test('a block copies, clears and pastes as cells', async () => {
    const { text } = setup(PEAKS)
    await click(1, 0)
    fireEvent.mouseDown(cell(1, 0), { button: 0 })
    fireEvent.mouseMove(cell(2, 1), { buttons: 1 })
    const copied = clipboard('cut')
    expect(copied.getData('text/plain')).toBe('Fuji\t3776\nKita\t3193')
    expect(text()).toBe('peak,height\n,\n,\n')
    await click(2, 1)
    clipboard('paste', copied)
    expect(text()).toBe('peak,height,\n,\n,Fuji,3776\n,Kita,3193\n')
  })

  test('typing over a block replaces its first cell', async () => {
    const { text } = setup(PEAKS)
    await click(1, 0)
    await userEvent.keyboard('{Escape}Aka')
    expect(text()).toBe('peak,height\nAka,3776\nKita,3193\n')
  })

  test('an empty file starts with one cell', async () => {
    const { text } = setup('')
    await click(0, 0)
    await userEvent.keyboard('name{Enter}Ada')
    expect(text()).toBe('name\nAda')
  })

  test('the cell being edited stays mounted when it scrolls away', async () => {
    const rows = Array.from({ length: 3000 }, (_, i) => `row ${i},${i}`)
    const { text } = setup(['a,b', ...rows].join('\n'))
    await click(1, 0)
    const scroller = tableScroller()
    act(() => {
      scroller.scrollTop = 40_000
    })
    await expect
      .poll(() => within(scroller).queryByText('row 1430'))
      .not.toBeNull()
    await userEvent.keyboard('{End}!')
    expect(text()).toContain('\nrow 0!,0\n')
  })

  test('long text scrolls inside its cell, and the column keeps its width', async () => {
    const { text } = setup(PEAKS)
    const before = cell(1, 0).getBoundingClientRect()
    await click(1, 0)
    await userEvent.keyboard(`{End}${' san'.repeat(20)}`)
    const box = focused().getBoundingClientRect()
    expect(box.width).toBeLessThanOrEqual(before.width)
    expect(box.height).toBeLessThanOrEqual(before.height)
    expect(focused().scrollLeft).toBeGreaterThan(0)
    await userEvent.keyboard('{Tab}')
    expect(text()).toContain(' san san,3776')
    expect(cell(1, 0).getBoundingClientRect().width).toBe(before.width)
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(cell(1, 0).getBoundingClientRect().width).toBe(before.width)
  })

  test('a cell with line breaks opens downward and shows every line', async () => {
    setup('a,b\n"one\ntwo\nthree",1\n2,3\n')
    const { width } = cell(1, 0).getBoundingClientRect()
    await click(1, 0)
    const input = focused()
    expect(input.getBoundingClientRect().height).toBeGreaterThanOrEqual(60)
    expect(input.getBoundingClientRect().width).toBeLessThanOrEqual(width)
    input.setSelectionRange(5, 5)
    await userEvent.keyboard('{ArrowDown}')
    expect(place()).toBe('a, row 1')
    await userEvent.keyboard('{ArrowDown}')
    expect(place()).toBe('a, row 2')
  })

  test('Enter after a run of Tabs goes back to the column it began in', async () => {
    const { text } = setup('a,b,c,d\n1,2,3,4\n5,6,7,8\n')
    await click(1, 1)
    await userEvent.keyboard('{Tab}{Tab}{Enter}')
    expect(place()).toBe('b, row 2')
    await userEvent.keyboard('{Tab}{Enter}x{Tab}y{Enter}')
    expect(place()).toBe('b, row 4')
    expect(text()).toBe('a,b,c,d\n1,2,3,4\n5,6,7,8\n,x,y,\n,,,\n')
    await click(1, 1)
    await userEvent.keyboard('{Tab}')
    await click(1, 3)
    await userEvent.keyboard('{Enter}')
    expect(place()).toBe('d, row 2')
  })

  test('dragging past an edge scrolls and keeps selecting', async () => {
    setup(WIDE)
    const scroller = tableScroller()
    const box = scroller.getBoundingClientRect()
    mouse('mouseDown', cell(1, 0), box.left + 60, box.top + 40)
    mouse('mouseMove', document.body, box.left + 60, box.bottom + 60)
    await expect
      .poll(() => scroller.scrollTop, SLOW_FRAMES)
      .toBeGreaterThan(300)
    expect(picked().length).toBeGreaterThan(15)
    expect(new Set(picked().map((text) => text!.split(':')[1])).size).toBe(1)
    mouse('mouseMove', document.body, box.right + 60, box.top + 100)
    await expect
      .poll(() => scroller.scrollLeft, SLOW_FRAMES)
      .toBeGreaterThan(200)
    fireEvent.mouseUp(window)
    const lastStepDrawn = new Promise((resolve) => setTimeout(resolve, 100))
    await lastStepDrawn
    const { scrollLeft } = scroller
    mouse('mouseMove', document.body, box.right + 60, box.top + 100)
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(scroller.scrollLeft).toBe(scrollLeft)
  })

  test('selecting whole rows or the whole table does not scroll it', async () => {
    setup(WIDE)
    const scroller = tableScroller()
    const shown = () =>
      document.querySelectorAll('tr[aria-rowindex="4"] > [aria-colindex]')
        .length - 1
    await click(3, -1)
    expect(picked()).toHaveLength(shown())
    expect(scroller.scrollLeft).toBe(0)
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}')
    expect(picked()).toHaveLength(2 * shown())
    expect(scroller.scrollLeft).toBe(0)
    await click(2, 0)
    await userEvent.keyboard('{Control>}aa{/Control}')
    expect(picked().length).toBeGreaterThan(40)
    expect([scroller.scrollLeft, scroller.scrollTop]).toEqual([0, 0])
  })

  test('a cell in a column that was out of view can be reached and edited', async () => {
    const { text } = setup(VERY_WIDE)
    const row = () => text().split('\n')[1]!.split(',')
    await click(1, 0)
    for (let step = 0; step < 30; step++) await userEvent.keyboard('{Tab}')
    await userEvent.keyboard('new{Enter}')
    expect(row()[30]).toContain('new')
    expect(row()).toHaveLength(200)

    const scroller = tableScroller()
    act(() => {
      scroller.scrollLeft = scroller.scrollWidth
    })
    await expect.poll(() => cellAt(2, 199)).not.toBeNull()
    await userEvent.click(cellAt(2, 199)!, { position: { x: 12, y: 12 } })
    await userEvent.keyboard('{Control>}a{/Control}last')
    expect(text().split('\n')[2]!.split(',')[199]).toBe('last')
    expect(screen.getAllByRole('columnheader').length).toBeLessThan(60)
  })

  test('dragging over row numbers, or Shift and a click, selects those rows', async () => {
    setup('a,b\n1,2\n3,4\n5,6\n7,8\n')
    fireEvent.mouseDown(cell(1, -1))
    fireEvent.mouseMove(cell(2, -1), { buttons: 1 })
    expect(picked()).toEqual(['1', '2', '3', '4'])
    fireEvent.mouseUp(window)
    fireEvent.mouseDown(cell(3, -1), { shiftKey: true })
    expect(picked()).toEqual(['1', '2', '3', '4', '5', '6'])
  })

  test('clicking a header does not move the rows under it', async () => {
    setup(WIDE)
    const scroller = tableScroller()
    act(() => {
      scroller.scrollTop = 500
    })
    await click(0, 1)
    expect(place()).toBe('Header, column 2')
    expect(scroller.scrollTop).toBe(500)
  })

  test('a selection growing upwards is not hidden by the header', async () => {
    setup(WIDE)
    const scroller = tableScroller()
    act(() => {
      scroller.scrollTop = 500
    })
    await expect.poll(() => cell(20, 0)).not.toBeNull()
    await click(20, 0)
    await userEvent.keyboard(`{Escape}{Shift>}${'{ArrowUp}'.repeat(6)}{/Shift}`)
    const header = cell(0, 0).getBoundingClientRect()
    expect(cell(14, 0).getBoundingClientRect().top).toBeGreaterThanOrEqual(
      Math.floor(header.bottom),
    )
  })

  test('a click away from the table leaves the cell and keeps what was typed', async () => {
    const { text } = setup(PEAKS)
    await click(1, 0)
    await userEvent.keyboard('{End}san')
    const { width, height } = tableScroller().getBoundingClientRect()
    await userEvent.click(tableScroller(), {
      position: { x: width - 10, y: height - 10 },
    })
    expect(document.querySelector('td textarea')).toBeNull()
    expect(text()).toBe('peak,height\nFujisan,3776\nKita,3193\n')
  })

  test('a click elsewhere on the page drops the picked row', async () => {
    setup(PEAKS)
    await click(1, -1)
    expect(picked()).toEqual(['Fuji', '3776'])
    await userEvent.click(document.documentElement, {
      position: { x: 5, y: 500 },
    })
    expect(picked()).toEqual([])
  })

  test('sorting drops the selection, so it never lands on other rows', async () => {
    setup(PEAKS)
    await click(1, -1)
    expect(picked()).toEqual(['Fuji', '3776'])
    await userEvent.click(page.getByRole('button', { name: 'Sort by height' }))
    expect(picked()).toEqual([])
  })

  test('undo goes back to the cell it changes', async () => {
    const { text } = setup(WIDE)
    await click(1, 0)
    await userEvent.keyboard('{End}!')
    await userEvent.keyboard('{Control>}{End}{/Control}')
    expect(place()).toBe('column 19, row 100')
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(text()).toBe(WIDE)
    expect(place()).toBe('column 0, row 1')
    await userEvent.click(
      page.getByRole('button', { name: 'Sort by column 1' }).first(),
    )
    await click(3, 0)
    const { value } = focused()
    await userEvent.keyboard('{End}?{Control>}{End}z{/Control}')
    expect(place()).toBe('column 0, row 3')
    expect(focused().value).toBe(value)
  })

  test('undoing a deleted row while sorted leaves no cell picked, since the rows move', async () => {
    const { text } = setup(PEAKS)
    await userEvent.click(page.getByRole('button', { name: 'Sort by height' }))
    await userEvent.click(cell(1, 0), { button: 'right' })
    await choose('Row', 'Delete row')
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(text()).toBe(PEAKS)
    expect(document.querySelector('td textarea')).toBeNull()
  })

  test('the page keys go as far as the rows in view', async () => {
    setup(WIDE)
    await click(1, 1)
    await userEvent.keyboard('{PageDown}')
    expect(place()).toBe('column 1, row 9')
    await userEvent.keyboard('{PageUp}{PageUp}')
    expect(place()).toBe('Header, column 2')
  })

  test('dragging over the text of a cell selects it from the first press', async () => {
    setup('a\nsome longer words here\n')
    const { left, top } = cell(1, 0).getBoundingClientRect()
    mouse('mouseDown', cell(1, 0), left + 9, top + 14)
    expect(focused().value).toBe('some longer words here')
    mouse('mouseMove', focused(), left + 60, top + 14)
    const { selectionStart, selectionEnd } = focused()
    expect(selectionStart).toBe(0)
    expect(selectionEnd).toBeGreaterThan(3)
    fireEvent.mouseUp(window)
  })

  const pasteText = (text: string) => {
    const data = new DataTransfer()
    data.setData('text/plain', text)
    clipboard('paste', data)
  }

  test('lines of CSV fill an empty cell and those around it, but stay text inside other text', async () => {
    const { text } = setup('')
    await click(0, 0)
    pasteText('peak,height\n"Fuji, Shizuoka",3776\n')
    expect(text()).toBe('peak,height\n"Fuji, Shizuoka",3776')
    await click(1, 1)
    pasteText('1,2\n3,4')
    expect(text()).toBe('peak,height\n"Fuji, Shizuoka",3776')
  })

  test('200,000 pasted rows fill the table', async () => {
    const { text } = setup('')
    await click(0, 0)
    const pasted = Array.from({ length: 200_000 }, (_, at) => `${at},a`)
    pasteText(pasted.join('\n'))
    const { length } = pasted.join('\n')
    expect(text()).toHaveLength(length)
    expect(clipboard('copy').getData('text/plain')).toHaveLength(length)
  })

  test('one copied cell that looks like lines of CSV pastes as one cell', async () => {
    const { text } = setup('a\n"Ueno, Tokyo\nUmeda, Osaka"\n')
    await click(1, 0)
    await userEvent.keyboard('{Escape}')
    const copied = clipboard('copy')
    await userEvent.keyboard('{Enter}{Enter}{Escape}')
    expect(place()).toBe('a, row 2')
    clipboard('paste', copied)
    expect(text()).toBe(
      'a\n"Ueno, Tokyo\nUmeda, Osaka"\n"Ueno, Tokyo\nUmeda, Osaka"\n',
    )
  })

  test('Tab widens a table that is only a header, so a new file fills in from left to right', async () => {
    const { text } = setup('')
    await click(0, 0)
    await userEvent.keyboard('peak{Tab}height{Enter}Fuji{Tab}3776')
    expect(text()).toBe('peak,height\nFuji,3776')
  })
})
