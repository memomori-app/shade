import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { FileViewModeToggle } from '@memomori-app/shade/file/components/molecules/file-view-mode-toggle'

test('names both layouts, marks the one in use and selects the other', () => {
  const onSelect = vi.fn()
  render(<FileViewModeToggle mode="list" onSelect={onSelect} />)
  const list = screen.getByRole('button', { name: 'List view' })
  const grid = screen.getByRole('button', { name: 'Grid view' })

  expect(list.getAttribute('aria-pressed')).toBe('true')
  expect(grid.getAttribute('aria-pressed')).toBe('false')

  fireEvent.click(grid)

  expect(onSelect.mock.calls).toEqual([['grid']])
})
