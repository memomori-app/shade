import { act, fireEvent, render } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { describe, expect, test } from 'vitest'
import '../../../../test-styles.css'
import { parseDelimited, type Delimiter } from '@memomori-app/charon/delimited'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'
import { useTextEditor } from '@memomori-app/shade/file/test-fixtures/use-text-editor'

function setup(doc: string, delimiter: Delimiter) {
  let shown = doc
  let change: (text: string) => void
  function Host() {
    const { text, editor, setText } = useTextEditor(doc)
    shown = text
    change = (next) => act(() => setText(next))
    return (
      <div style={{ height: 300, display: 'flex', flexDirection: 'column' }}>
        <CsvTable content={text} delimiter={delimiter} editor={editor} />
      </div>
    )
  }
  render(<Host />)
  return {
    text: () => shown,
    cells: () => parseDelimited(shown, delimiter),
    replace: (next: string) => change(next),
  }
}

const cell = (row: number, column: number) =>
  document.querySelector<HTMLTableCellElement>(
    `tr[aria-rowindex="${row + 1}"] > :nth-child(${column + 2})`,
  )!

const click = (row: number, column: number) =>
  userEvent.click(cell(row, column), { position: { x: 12, y: 12 } })

const input = () => document.activeElement as HTMLTextAreaElement

const picked = () => document.querySelectorAll('[aria-selected]').length

function clipboard(type: 'copy' | 'cut' | 'paste', data = new DataTransfer()) {
  const event = new ClipboardEvent(type, {
    clipboardData: data,
    bubbles: true,
    cancelable: true,
  })
  const isNative = fireEvent(input(), event)
  return { data, isNative }
}

const TABLES: {
  name: string
  doc: string
  at: [row: number, column: number]
  delimiter?: Delimiter
}[] = [
  { name: 'a word', doc: 'a,b\none,two\nx,y\n', at: [1, 0] },
  { name: 'a number', doc: 'a,b\none,1200\nx,y\n', at: [1, 1] },
  { name: 'an empty cell', doc: 'a,b\n,two\nx,y\n', at: [1, 0] },
  { name: 'a header', doc: 'a,b\none,two\nx,y\n', at: [0, 1] },
  { name: 'the last cell', doc: 'a,b\none,two\nx,y', at: [2, 1] },
  { name: 'a comma', doc: 'a,b\n"one, two",z\nx,y\n', at: [1, 0] },
  { name: 'quote marks', doc: 'a,b\n"say ""hi""",z\nx,y\n', at: [1, 0] },
  { name: 'line breaks', doc: 'a,b\n"one\ntwo",z\nx,y\n', at: [1, 0] },
  { name: 'Japanese and emoji', doc: 'a,b\n日本語😀,z\nx,y\n', at: [1, 0] },
  { name: 'spaces around it', doc: 'a,b\n  one ,z\nx,y\n', at: [1, 0] },
  { name: 'a short row', doc: 'a,b,c\none\nx,y,z\n', at: [1, 2] },
  { name: 'blank lines around it', doc: 'a,b\n\none,two\n\nx,y\n', at: [1, 1] },
  { name: 'an open quote', doc: 'a,b\nx,y\none,"two', at: [2, 1] },
  { name: 'one column', doc: 'a\none\nx\n', at: [1, 0] },
  { name: 'Windows line ends', doc: 'a,b\r\none,two\r\nx,y\r\n', at: [1, 1] },
  {
    name: 'tabs between cells',
    doc: 'a\tb\none, two\tz\nx\ty\n',
    at: [1, 0],
    delimiter: '\t',
  },
]

const VALUES = ['x', 'a, b', 'say "hi"', 'one\ntwo', 'a\tb', '日本', ' ']

describe.each(TABLES)('$name', ({ doc, at, delimiter = ',' }) => {
  const [row, column] = at
  const before = parseDelimited(doc, delimiter)
  const old = before[row]![column] ?? ''
  const open = () => setup(doc, delimiter)
  const withCell = (value: string) =>
    before.map((cells, index) => {
      if (index !== row) return cells
      const next = [...cells]
      while (next.length <= column) next.push('')
      next[column] = value
      return next
    })

  test('typing changes only this cell, and undo gives back the same text', async () => {
    const { text, cells } = open()
    await click(row, column)
    input().setSelectionRange(0, input().value.length)
    await userEvent.keyboard('new')
    expect(cells()).toEqual(withCell('new'))
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(text()).toBe(doc)
  })

  test('any value typed in comes back the same', async () => {
    const { cells } = open()
    await click(row, column)
    for (const value of VALUES) {
      fireEvent.change(input(), { target: { value } })
      expect(input().value).toBe(value)
      expect(cells()).toEqual(withCell(value))
    }
  })

  test('Ctrl+A selects the text of the cell, then the whole table', async () => {
    const { cells } = open()
    await click(row, column)
    if (old) {
      await userEvent.keyboard('{Control>}a{/Control}')
      const { selectionStart, selectionEnd, value } = input()
      expect(value.slice(selectionStart, selectionEnd)).toBe(old)
      expect(picked()).toBe(0)
    }
    await userEvent.keyboard('{Control>}a{/Control}')
    const width = Math.max(...before.map((cells) => cells.length))
    expect(picked()).toBe(before.length * width)
    await userEvent.keyboard('{Delete}')
    expect(cells().flat().join('')).toBe('')
    expect(cells()).toHaveLength(before.length)
  })

  test('a picked cell copies, clears and pastes back the same', async () => {
    const { cells } = open()
    await click(row, column)
    await userEvent.keyboard('{Escape}')
    expect(picked()).toBe(1)
    const { data } = clipboard('cut')
    expect(data.getData('text/plain')).toBe(old)
    expect(cells()[row]![column] ?? '').toBe('')
    clipboard('paste', data)
    expect(cells()[row]![column] ?? '').toBe(old)
    expect(cells().filter((_, index) => index !== row)).toEqual(
      before.filter((_, index) => index !== row),
    )
  })

  test('moving through it with the keys changes nothing', async () => {
    const { text } = open()
    await click(row, column)
    for (const key of ['ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowUp'])
      await userEvent.keyboard(`{${key}}`)
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}{Escape}{Escape}')
    expect(text()).toBe(doc)
  })

  test('a row added below and deleted again leaves the rest alone', async () => {
    const { cells } = open()
    await click(before.length - 1, 0)
    await userEvent.keyboard('{Enter}')
    expect(cells()).toHaveLength(before.length + 1)
    if (before.length < 2) return
    await userEvent.keyboard('{Enter}')
    expect(cells()).toEqual(before)
  })
})

describe('selecting cells with the keys', () => {
  const GRID = 'a,b,c\n1,2,3\n4,5,6\n7,8,9\n'
  const copied = () => clipboard('copy').data.getData('text/plain')
  const press = (keys: string) => userEvent.keyboard(keys)
  const label = () => input().getAttribute('aria-label')

  test.each([
    ['{Shift>}{ArrowDown}{/Shift}', '5\n8'],
    ['{Shift>}{ArrowRight}{/Shift}', '5\t6'],
    ['{Home}{Shift>}{ArrowUp}{/Shift}', '2\n5'],
    ['{Home}{Shift>}{ArrowLeft}{/Shift}', '4\t5'],
    ['{Escape}{Shift>}{End}{/Shift}', '5\t6'],
    ['{Escape}{Shift>}{Home}{/Shift}', '4\t5'],
    ['{Escape}{Control>}{Shift>}{ArrowUp}{/Shift}{/Control}', 'b\n2\n5'],
    ['{Escape}{Control>}{Shift>}{End}{/Shift}{/Control}', '5\t6\n8\t9'],
  ])('%s', async (keys, cells) => {
    setup(GRID, ',')
    await click(2, 1)
    await press(`{End}${keys}`)
    expect(copied()).toBe(cells)
  })

  test('Shift and an arrow selects the text of the cell before its neighbors', async () => {
    setup('a\nword\nx\n', ',')
    await click(1, 0)
    await press('{End}{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}')
    expect(picked()).toBe(0)
    expect(input().selectionEnd - input().selectionStart).toBe(2)
  })

  test('Ctrl and an arrow goes to the edge of the table', async () => {
    setup(GRID, ',')
    await click(2, 1)
    await press('{Control>}{ArrowDown}{/Control}')
    expect(label()).toBe('b, row 3')
    await press('{Control>}{ArrowUp}{/Control}')
    expect(label()).toBe('Header, column 2')
    await press('{Escape}{Control>}{ArrowRight}{/Control}')
    expect(label()).toBe('Header, column 3')
  })

  test('an arrow leaves the selected table', async () => {
    setup(GRID, ',')
    await userEvent.click(cell(0, -1))
    expect(picked()).toBe(12)
    await press('{ArrowDown}')
    expect(picked()).toBe(0)
    expect(label()).toBe('a, row 1')
  })
})
