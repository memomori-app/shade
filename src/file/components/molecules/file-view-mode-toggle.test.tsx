import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { FileViewModeToggle } from '@memomori-app/shade/file/components/molecules/file-view-mode-toggle'
import type { FileViewMode } from '@memomori-app/shade/file/state/domain/file-view-mode'

function setup(mode: FileViewMode) {
  const onSelect = vi.fn()
  render(<FileViewModeToggle mode={mode} onSelect={onSelect} />)
  return onSelect
}

describe('FileViewModeToggle', () => {
  test('advances to the next mode', () => {
    const onSelect = setup('list')

    fireEvent.click(screen.getByLabelText('Switch to grid view'))

    expect(onSelect.mock.calls).toEqual([['grid']])
  })

  test('wraps around from the last mode', () => {
    const onSelect = setup('grid')

    fireEvent.click(screen.getByLabelText('Switch to list view'))

    expect(onSelect.mock.calls).toEqual([['list']])
  })
})
