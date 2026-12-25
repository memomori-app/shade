import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { TablePickerPanel } from '@memomori-app/shade/core/components/molecules/table-picker-panel'

function setup() {
  const onSelect = vi.fn()
  const onClose = vi.fn()
  render(
    <TablePickerPanel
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

describe('TablePickerPanel', () => {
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

  test('hides the preview again when the pointer leaves the grid', () => {
    const { cell, grid } = setup()

    fireEvent.mouseEnter(cell(1, 2))
    fireEvent.mouseLeave(grid())

    expect(screen.queryByText('2 × 3')).toBeNull()
  })

  test('highlights exactly the rectangle from the origin to the cursor', () => {
    const { cell } = setup()

    fireEvent.mouseEnter(cell(1, 1))

    expect(cell(0, 0).className).toContain('bg-surface-hover')
    expect(cell(1, 1).className).toContain('bg-surface-hover')
    expect(cell(0, 2).className).not.toContain('bg-surface-hover')
    expect(cell(2, 0).className).not.toContain('bg-surface-hover')
  })

  test('selects the 1-based size and closes on click', () => {
    const { cell, onSelect, onClose } = setup()

    fireEvent.click(cell(1, 2))

    expect(onSelect).toHaveBeenCalledWith(2, 3)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('closes on Escape', () => {
    const { onClose, onSelect } = setup()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })
})
