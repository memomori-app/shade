import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { TableSizePicker } from '@memomori-app/shade/core/components/molecules/table-size-picker'

function setup() {
  const onSelect = vi.fn()
  const onClose = vi.fn()
  render(
    <TableSizePicker
      position={{ x: 10, y: 20 }}
      onSelect={onSelect}
      onClose={onClose}
    />,
  )
  const panel = () =>
    screen.getByRole('dialog').firstElementChild as HTMLElement
  const grid = () => panel().children[1] as HTMLElement
  const rows = () => Array.from(grid().children) as HTMLElement[]
  const cell = (r: number, c: number) => rows()[r].children[c] as HTMLElement
  return {
    onSelect,
    onClose,
    grid,
    rows,
    cell,
    size: () => [rows().length, rows()[0].children.length] as const,
  }
}

describe('TableSizePicker', () => {
  test('grows only the axis that was reached', () => {
    const { cell, size } = setup()
    expect(size()).toEqual([3, 3])

    fireEvent.mouseEnter(cell(0, 2))
    expect(size()).toEqual([3, 4])

    fireEvent.mouseEnter(cell(2, 0))
    expect(size()).toEqual([4, 4])
  })

  test('stops growing at 8 rows and 12 columns', () => {
    const { cell, rows, size } = setup()

    for (let i = 0; i < 20; i++) {
      const [r, c] = size()
      fireEvent.mouseEnter(cell(r - 1, c - 1))
    }

    expect(size()).toEqual([8, 12])
    for (const row of rows()) expect(row.children.length).toBe(12)
  })

  test('previews the 1-based dimensions under the cursor', () => {
    const { cell } = setup()

    fireEvent.mouseEnter(cell(1, 2))

    expect(screen.getByText('2 × 3')).toBeDefined()
  })

  test('Enter picks the size shown, also after the pointer left', async () => {
    const { cell, grid, onSelect } = setup()

    fireEvent.mouseEnter(cell(1, 2))
    fireEvent.mouseLeave(grid())
    expect(screen.getByText('2 × 3')).toBeDefined()
    await userEvent.keyboard('{Enter}')

    expect(onSelect).toHaveBeenCalledWith(2, 3)
  })

  test('selects the 1-based size and closes on click', () => {
    const { cell, onSelect, onClose } = setup()

    fireEvent.click(cell(1, 2))

    expect(onSelect).toHaveBeenCalledWith(2, 3)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('the arrow keys pick a size past the cells first shown', async () => {
    const { cell, onSelect } = setup()
    await waitFor(() => expect(document.activeElement).toBe(cell(0, 0)))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}')

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: '4 × 2' }),
    )
    await userEvent.keyboard('{Enter}')

    expect(onSelect).toHaveBeenCalledWith(4, 2)
  })

  test('closes on Escape', () => {
    const { onClose, onSelect } = setup()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })
})
