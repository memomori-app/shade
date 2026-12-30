import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import '../../../../.storybook/styles.css'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'

function firstColumn() {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[1]?.textContent)
    .filter((cell) => cell !== undefined)
}

describe('CsvTable', () => {
  test('sorting compares numbers by value, puts blanks last, and a third click restores file order', () => {
    render(
      <div style={{ height: 400, display: 'flex' }}>
        <CsvTable content={'size\n10\n\n9\n100\n'} delimiter="," />
      </div>,
    )
    const header = screen.getByRole('button', { name: 'size' })

    fireEvent.click(header)
    expect(firstColumn()).toEqual(['9', '10', '100', ''])
    fireEvent.click(header)
    expect(firstColumn()).toEqual(['100', '10', '9', ''])
    fireEvent.click(header)
    expect(firstColumn()).toEqual(['10', '', '9', '100'])
  })

  test('a large file mounts only the rows in view', () => {
    const content = ['id', ...Array.from({ length: 20_000 }, (_, i) => i)].join(
      '\n',
    )
    render(
      <div style={{ height: 400, display: 'flex', flexDirection: 'column' }}>
        <CsvTable content={content} delimiter="," />
      </div>,
    )

    expect(screen.getByRole('table').getAttribute('aria-rowcount')).toBe(
      '20001',
    )
    expect(screen.getAllByRole('row').length).toBeLessThan(100)
  })

  test('a column resizes by keyboard and by drag, never below its minimum, and a double click restores it', () => {
    render(
      <div style={{ height: 400, display: 'flex' }}>
        <CsvTable
          content={`name,size\n${'long '.repeat(30)},1\n`}
          delimiter=","
        />
      </div>,
    )
    const handle = screen.getByRole('separator', { name: 'Resize name' })
    const width = () =>
      Math.round(handle.closest('th')!.getBoundingClientRect().width)
    const initial = width()

    fireEvent.keyDown(handle, { key: 'ArrowRight' })
    expect(width()).toBe(initial + 10)
    fireEvent.keyDown(handle, { key: 'Home' })
    expect(width()).toBe(48)
    fireEvent.doubleClick(handle)
    expect(width()).toBe(initial)

    handle.setPointerCapture = () => {}
    fireEvent.pointerDown(handle, { button: 0, clientX: 100 })
    fireEvent.pointerMove(handle, { clientX: 160 })
    expect(width()).toBe(initial + 60)
  })

  test('only a cell that is cut off gets a title', () => {
    render(
      <div style={{ height: 400, display: 'flex' }}>
        <CsvTable
          content={`name,size\n${'long '.repeat(30)},1\n`}
          delimiter=","
        />
      </div>,
    )
    const [, long, short] = screen.getAllByRole('cell')
    fireEvent.mouseEnter(long!)
    fireEvent.mouseEnter(short!)

    expect(long!.title).toContain('long long')
    expect(short!.hasAttribute('title')).toBe(false)
  })
})
